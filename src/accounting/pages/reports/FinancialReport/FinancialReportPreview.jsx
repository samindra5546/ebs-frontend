// --- third-party packages ---
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import pdfMake from 'pdfmake/build/pdfmake.js';
import { Table } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { FaList } from 'react-icons/fa';
import { SiMicrosoftexcel } from 'react-icons/si';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useGET from '@accounting/hooks/use-get.hook';
import {
  resolveDisplayCurrency,
  withCurrencyInFileName,
  withCurrencyInTitle
} from '@accounting/hooks/useDynamicCurrencyOptions';
import { formatDateWithMonth } from '@accounting/utilities/acc_dateFormatter';
import { gl_summary_report_path } from '@accounting/utilities/pathName';
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import {
  getFormattedFileName,
  withoutEmptyValues
} from '@accounting/utils/commonFunc';
import { exportStyledXL } from '@accounting/utils/exportXL';
import formatDate from '@accounting/utils/formatDate';
import amountFormatter from '@accounting/utils/other-text';
import {
  REPORT_PRIMARY_BG,
  REPORT_PRIMARY_TEXT
} from '@accounting/utils/reportTheme';

// --- other modules ---
import { useUserContext } from '@/context/UserProvider';
import { getActiveBranch } from '@/utilities/localStorage';

// --- local ---
import { buildAccountRowMeta } from '../excelAccountColumns';
import formatTransaction from '../transactionHelper';
import useBranches from '../useBranches';

//pdfMake
// Tree leaf marker: contra GLs (and the net-off row, which the API sends with
// `isContraGL: false`) get an orange dot instead of the default blue one.
const contraLeafIcon = (original) => {
  if (original?.isContraGL === true)
    return <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>🟠 (-)</span>;
  if (original?.accountName === 'Contra GL Net-Off') return '🟠';
  return undefined;
};

// import pdfMake from 'pdfmake/build/pdfmake';
// import pdfFonts from 'pdfmake/build/vfs_fonts';
// import { poppinsRegular, poppinsBold } from './customFont';

// pdfMake.vfs = pdfFonts.pdfMake.vfs;
// window.pdfMake.vfs['poppinsRegular'] = poppinsRegular;
// window.pdfMake.vfs['poppinsBold'] = poppinsBold;

// Everything on a details row that is NOT a period column. The period columns
// are derived by ELIMINATION rather than from the dates, because the two reports
// label them differently - Balance Sheet returns bare fiscal month names
// ("July"), Income Statement returns month+year ("January 2026"). Object key
// order is the API's own chronological order, so it needs no sorting.
const DETAILS_META_KEYS = new Set([
  'accountId',
  'accountNo',
  'accountName',
  'parentAccountNo',
  'accTypeId',
  'levelId',
  'isParent',
  'rowKind',
  'openingBalance',
  'currentMonth',
  'previousMonth',
  'fullYear',
  'subTrees',
  'sl',
  'level'
]);

// Current Month / Previous Month lead and Full Year trails, in the same order
// the API itself returns them, with the derived period columns in between. Each
// is included only when the row actually carries it, so a response missing one
// simply renders one fewer column rather than a blank one.
//
// `openingBalance` is deliberately NOT here: it stays in DETAILS_META_KEYS (so
// it can never leak in as a period column either) and is dropped from the
// Balance Sheet details view entirely.
const buildDetailsAmountKeys = (rows) => {
  const first = rows?.[0] ?? {};
  const periodKeys = Object.keys(first).filter(
    (key) => !DETAILS_META_KEYS.has(key)
  );

  return [
    ...('currentMonth' in first ? ['currentMonth'] : []),
    ...('previousMonth' in first ? ['previousMonth'] : []),
    ...periodKeys,
    ...('fullYear' in first ? ['fullYear'] : [])
  ];
};

const DETAILS_AMOUNT_LABELS = {
  currentMonth: 'Current Month',
  previousMonth: 'Previous Month',
  fullYear: 'Full Year'
};

/**
 * Details amounts follow the same Dr./Cr. convention the summary report uses:
 * the MAGNITUDE plus a side marker, never a signed number.
 *
 * One helper for the table, the PDF and the Excel string column, so the three
 * can't drift - the amount keys are already shared for exactly that reason.
 *
 *   null / undefined / ''  -> ''      (a month the row does not carry stays blank)
 *   0                      -> '0.00'  (no side; formatTransaction returns '')
 *   1234.5                 -> '1,234.50 Dr.'
 *   -1234.5                -> '1,234.50 Cr.'
 *
 * The zero case is why the marker is appended conditionally rather than
 * interpolated unconditionally as the summary's inline template does - that
 * leaves a dangling separator on every zero row, and details reports are mostly
 * zeros in the months a company has not reached yet.
 *
 * Amounts arrive as STRINGS from this endpoint ('0.00000'), hence the explicit
 * Number() - and hence the null check happening first, since Number(null) is 0.
 */
const formatDetailsAmount = (accTypeId, value) => {
  if (value === null || value === undefined || value === '') return '';

  const { amount, transactionType } = formatTransaction(
    accTypeId,
    Number(value)
  );

  return transactionType ? `${amount} ${transactionType}` : amount;
};

const FinancialReportPreview = ({ params = {} }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [globalFilter, setGlobalFilter] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const handleFilteredDataChange = useCallback((_data, _filters, search) => {
    setGlobalFilter(search ?? '');
  }, []);

  // No column defines a filterFn here (showColFilter is also false), so the
  // only live filter on this page is the global "Search all columns..." box.
  const globalSearchableKeys = [
    'accountNo',
    'accountName',
    'parentAccountBalance',
    'preParentAccountBalance'
  ];

  const matchesGlobalFilter = (item, search) => {
    if (!search?.trim()) return true;
    const lowerSearch = search.trim().toLowerCase();
    return globalSearchableKeys.some((key) =>
      item?.[key]?.toString().toLowerCase().includes(lowerSearch)
    );
  };

  // Rebuilds the tree from the raw source instead of trusting the table's
  // row model output — a matched row's own `.subTrees` still points at its
  // full, unfiltered subtree, so re-flattening it would leak unrelated rows.
  const filterFinancialTree = (nodes = [], search = '') => {
    if (!search?.trim()) return nodes;

    return nodes.reduce((acc, node) => {
      const matchedChildren = filterFinancialTree(node?.subTrees ?? [], search);
      const isMatch = matchesGlobalFilter(node, search);

      if (isMatch || matchedChildren.length > 0) {
        acc.push({ ...node, subTrees: matchedChildren });
      }

      return acc;
    }, []);
  };

  const locationState = useRef(location.state ?? {});
  const allFilters = locationState.current?.allFilters;
  const stepCounter = locationState.current?.stepCounter ?? 0;
  const goBackRoute = locationState.current?.goBackRoute ?? [];
  const comeBackIdentity = allFilters?.financialReportPageFilter?.rowIdentity;

  // console.log(locationState);

  const queryParams = withoutEmptyValues(params);

  const isBalanceSheet = queryParams?.reportType === 'BS';
  const isDetailsView = queryParams?.reportView === 'details';

  const [detailsPage, setDetailsPage] = useState(1);
  const [detailsSize, setDetailsSize] = useState(10);

  const detailsParams = {
    currentToDate: queryParams?.currentToDate,
    ...(isBalanceSheet
      ? {}
      : { currentFromDate: queryParams?.currentFromDate }),
    BranchIds: queryParams?.branchIds,
    currencyCode: queryParams?.currencyCode,
    ViewType: queryParams?.ViewType,
    // IsWithRectifyingEntries: Boolean(queryParams?.isWithRectifyingEntries),
    isIgnoreZero: queryParams?.isIgnoreZero,
    ...(isBalanceSheet
      ? {}
      : { isIgnoreClosingYear: queryParams?.isIgnoreClosingYear }),
    PageNumber: detailsPage,
    PageSize: detailsSize
  };

  const summaryEndpoint = isBalanceSheet
    ? API.GetBalanceSheetReport
    : API.GetIncomeStatementReport;

  const detailsEndpoint = isBalanceSheet
    ? API.GetBalanceSheetMonthWiseDetails
    : API.GetIncomeStatementMonthWiseDetails;

  const { data, isFetching: financialDataLoading } = useGET(
    isDetailsView ? detailsEndpoint : summaryEndpoint,
    isDetailsView ? detailsParams : queryParams,
    Boolean(Object.values(queryParams).length)
  );

  // Back to page 1 whenever the filter itself changes - otherwise a new filter
  // asks for page 4 of a result set that may only have one page.
  useEffect(() => {
    setDetailsPage(1);
  }, [
    queryParams?.ViewType,
    queryParams?.currentFromDate,
    queryParams?.currentToDate,
    queryParams?.branchIds,
    queryParams?.currencyCode,
    queryParams?.isIgnoreZero,
    queryParams?.isIgnoreClosingYear
  ]);

  const detailsData = isDetailsView ? data?.data : null;

  // The one source of the details report's month columns, shared by the table,
  // the PDF and the Excel export - three places that must agree on both which
  // months appear and in what order.
  const detailsAmountKeys = useMemo(
    () => (isDetailsView ? buildDetailsAmountKeys(detailsData?.rows) : []),
    [isDetailsView, detailsData]
  );

  const detailsAmountLabels = useMemo(
    () => detailsAmountKeys.map((key) => DETAILS_AMOUNT_LABELS[key] ?? key),
    [detailsAmountKeys]
  );

  const detailsColumns = useMemo(() => {
    if (!isDetailsView) return [];

    const amountCell = (info) =>
      formatDetailsAmount(info?.row?.original?.accTypeId, info.getValue());

    const amountColumns = detailsAmountKeys.map((key, index) => ({
      header: detailsAmountLabels[index],
      accessorKey: key,
      enableSorting: false,
      enableColumnFilter: false,
      meta: { align: 'right' },
      cell: amountCell
    }));

    return [
      // Dedicated expand/collapse column. DataTable's tree mode always takes
      // over the FIRST column's header and cell for the chevron toggle, so
      // keeping it separate is what lets Particulars render as a normal,
      // properly-headered (and sortable) column - same shape as
      // TrialBalanceReportPreview's expandableColumn.
      {
        header: 'SL',
        accessorKey: 'sl',
        size: 20,
        meta: { leafIcon: contraLeafIcon },
        enableSorting: false,
        enableGlobalFilter: false,
        enableColumnFilter: false
      },
      {
        header: 'Account No',
        accessorKey: 'accountNo',
        cell: ({ getValue, row }) => (
          <span
            style={
              row?.original?.isParent?.toLowerCase() === 'p'
                ? { fontWeight: '600' }
                : {}
            }>
            {getValue()}
          </span>
        )
      },
      {
        header: 'Account Name',
        accessorKey: 'accountName',
        cell: ({ getValue, row }) => (
          <span
            style={
              row?.original?.isParent?.toLowerCase() === 'p'
                ? { fontWeight: '600' }
                : {}
            }>
            {getValue()}
          </span>
        )
      },
      // Current Month / Previous Month / periods / Full Year all come from the
      // one derived key list, so the table can never disagree with the PDF or
      // Excel export.
      ...amountColumns
    ];
  }, [isDetailsView, detailsAmountKeys, detailsAmountLabels]);

  const formatRange = (fromDate, toDate) => {
    if (fromDate && toDate) {
      return `${formatDateWithMonth(fromDate)} to ${formatDateWithMonth(toDate)}`;
    } else if (fromDate) {
      return `As on ${formatDateWithMonth(fromDate)}`;
    } else if (toDate) {
      return `As on ${formatDateWithMonth(toDate)}`;
    }
    return '';
  };

  const currentYearDateRange = formatRange(
    queryParams?.currentFromDate,
    queryParams?.currentToDate
  );
  const previousYearDateRange = formatRange(
    queryParams?.previousFromDate,
    queryParams?.previousToDate
  );

  const renderRows = (items, level = 0) => {
    return (
      items?.length > 0 &&
      items?.map((item, ind) => {
        return (
          <React.Fragment key={item.accountNo + ind}>
            <tr
              style={{
                background: `${level === 0 ? '#e1e1e3' : 'none'} `
              }}>
              <td
                style={{
                  paddingLeft: `${level * 10}px`,
                  margin: '8px'
                }}>
                <span
                  className={`p-2 ${item?.subTrees?.length ? 'fw-bold' : ''}`}>
                  {item.accountName} ({item.accountNo})
                </span>
              </td>

              {/* parent amount */}
              <td
                className={`p-2 text-end ${
                  item?.subTrees?.length ? 'fw-bold' : ''
                }`}>
                {/* {item?.parentAccountBalance > 0
                  ? amountFormatter(item?.parentAccountBalance)
                  : `(${amountFormatter(
                      Math.abs(item?.parentAccountBalance)
                    )})`} */}

                {(() => {
                  const { amount, transactionType } = formatTransaction(
                    item.accTypeId,
                    item?.parentAccountBalance
                  );
                  return `${amount} - ${transactionType}`;
                })()}
              </td>

              {/* pre-parent amount */}
              <td
                className={`p-2 text-end ${
                  item?.subTrees?.length ? 'fw-bold' : ''
                }`}>
                {/* {item?.preParentAccountBalance > 0
                  ? amountFormatter(item?.preParentAccountBalance)
                  : `(${amountFormatter(
                      Math.abs(item?.preParentAccountBalance)
                    )})`} */}

                {(() => {
                  const { amount, transactionType } = formatTransaction(
                    item.accTypeId,
                    item?.preParentAccountBalance
                  );
                  return `${amount} - ${transactionType}`;
                })()}
              </td>
            </tr>
            {item.subTrees && renderRows(item.subTrees, level + 1)}
          </React.Fragment>
        );
      })
    );
  };

  const filteredByParentGlList = useCallback((arr) => {
    return (
      arr?.length > 0 &&
      arr?.filter((item) => {
        if (item.isParent !== 'C') {
          if (item.subTrees && item.subTrees.length > 0) {
            item.subTrees = filteredByParentGlList(item.subTrees);
          }
          return true;
        }
        return false;
      })
    );
  }, []);

  const displayCurrency = resolveDisplayCurrency(
    queryParams?.currencyCode,
    getActiveBranch()?.currencyCode
  );
  const titleText = withCurrencyInTitle('Financial Report', displayCurrency);
  const exportFileName = withCurrencyInFileName(
    'Financial Report',
    displayCurrency
  );
  const statementTitle = withCurrencyInTitle(
    isBalanceSheet
      ? 'Statement of Financial Position'
      : 'Statement of Profit or Loss and Other Comprehensive Income',
    displayCurrency
  );
  const statementHeading = isBalanceSheet
    ? `${statementTitle} ${currentYearDateRange}`
    : `${statementTitle} for the period from ${currentYearDateRange}`;
  const dataArr = data?.data?.chartofAccountTree || [];
  const exportData = filterFinancialTree(dataArr, globalFilter);

  const handleExportExcel = () => {
    const accountRowMeta = buildAccountRowMeta(exportData);
    const isParentAccount = (row) =>
      accountRowMeta.get(String(row?.accountNo))?.isParent?.toUpperCase() ===
      'P';
    const isTopLevelAccount = (row) =>
      accountRowMeta.get(String(row?.accountNo))?.level === 0;

    const decoration = [
      {
        key: 'accountNo',
        label: 'Account No',
        bold: (row) => isParentAccount(row),
        fontSize: (row) => (isParentAccount(row) ? 10 : 9),
        bgColor: (row) => (isTopLevelAccount(row) ? 'E1E1E3' : ''),
        width: 15
      },
      {
        key: 'accountName',
        label: 'Account Name',
        bold: (row) => isParentAccount(row),
        fontSize: (row) => (isParentAccount(row) ? 10 : 9),
        bgColor: (row) => (isTopLevelAccount(row) ? 'E1E1E3' : ''),
        width: 40,
        extra: {
          bold: true,
          fontSize: 10,
          align: 'right'
        }
      },
      {
        key: 'parentAccountBalance',
        label: currentYearDateRange
          ? `Amount (${currentYearDateRange})`
          : 'Amount',
        render: (row) => Math.abs(row?.parentAccountBalance || 0),
        format: '#,##0.00',
        bold: (row) => isParentAccount(row),
        fontSize: (row) => (isParentAccount(row) ? 10 : 9),
        bgColor: (row) => (isTopLevelAccount(row) ? 'E1E1E3' : ''),
        width: 30,
        extra: {
          bold: true,
          fontSize: 10,
          align: 'right'
        }
      },
      {
        key: 'currentYearTransactionType',
        label: ` `,
        render: (row) => {
          const { transactionType } = formatTransaction(
            row?.accTypeId,
            row?.parentAccountBalance
          );
          return `${transactionType}`;
        },
        bold: (row) => isParentAccount(row),
        fontSize: (row) => (isParentAccount(row) ? 10 : 9),
        bgColor: (row) => (isTopLevelAccount(row) ? 'E1E1E3' : ''),
        extra: {
          bold: true,
          fontSize: 10
        }
      },
      {
        key: 'preParentAccountBalance',
        label: previousYearDateRange
          ? `Amount (${previousYearDateRange})`
          : 'Amount',
        render: (row) => Math.abs(row?.preParentAccountBalance || 0),
        format: '#,##0.00',
        bold: (row) => isParentAccount(row),
        fontSize: (row) => (isParentAccount(row) ? 10 : 9),
        bgColor: (row) => (isTopLevelAccount(row) ? 'E1E1E3' : ''),
        width: 30,
        extra: {
          bold: true,
          fontSize: 10,
          align: 'right'
        }
      },
      {
        key: 'comparisonYearTransactionType',
        label: ` `,
        render: (row) => {
          const { transactionType } = formatTransaction(
            row?.accTypeId,
            row?.preParentAccountBalance
          );
          return `${transactionType}`;
        },
        bold: (row) => isParentAccount(row),
        fontSize: (row) => (isParentAccount(row) ? 10 : 9),
        bgColor: (row) => (isTopLevelAccount(row) ? 'E1E1E3' : ''),
        extra: {
          bold: true,
          fontSize: 10
        }
      }
    ];

    const grantTotalRow = [
      {
        accountName: 'Net Profit / Loss : ',
        parentAccountBalance: Math.abs(data?.data?.presentDifference || 0),
        currentYearTransactionType:
          data?.data?.presentDifference >= 0 ? `Dr.` : `Cr.`,
        preParentAccountBalance: Math.abs(data?.data?.pastDifference || 0),
        comparisonYearTransactionType:
          data?.data?.pastDifference >= 0 ? `Dr.` : `Cr.`
      }
    ];

    // The details report has its own column set (Particulars + Current Month +
    // Previous Month + the periods + Full Year) and its own row source, so it
    // needs its own decoration rather than the summary's two-balance one.
    // exportStyledXL walks `subTrees` itself, which is exactly what these rows
    // nest under.
    const detailsRowMeta = buildAccountRowMeta(detailsData?.rows ?? []);
    const isDetailsParent = (row) =>
      detailsRowMeta.get(String(row?.accountNo))?.isParent?.toUpperCase() ===
      'P';
    const isDetailsTopLevel = (row) =>
      detailsRowMeta.get(String(row?.accountNo))?.level === 0;

    const detailsDecoration = [
      {
        key: 'accountNo',
        label: 'Account No',
        bold: (row) => isDetailsParent(row),
        fontSize: (row) => (isDetailsParent(row) ? 10 : 9),
        bgColor: (row) => (isDetailsTopLevel(row) ? 'E1E1E3' : ''),
        width: 15
      },
      {
        key: 'accountName',
        label: 'Account Name',
        bold: (row) => isDetailsParent(row),
        fontSize: (row) => (isDetailsParent(row) ? 10 : 9),
        bgColor: (row) => (isDetailsTopLevel(row) ? 'E1E1E3' : ''),
        width: 40
      },
      // Two cells per period, exactly as the summary sheet does it for its own
      // balances: the magnitude stays a real number (so Excel can still sum and
      // format it) and the Dr./Cr. side rides in its own narrow column beside
      // it. Encoding "1,234.50 Cr." as one string would turn every amount into
      // text and break arithmetic in the sheet.
      ...detailsAmountKeys.flatMap((key, index) => [
        {
          key,
          label: detailsAmountLabels[index],
          render: (row) => Math.abs(Number(row?.[key] ?? 0)),
          format: '#,##0.00',
          bold: (row) => isDetailsParent(row),
          fontSize: (row) => (isDetailsParent(row) ? 10 : 9),
          bgColor: (row) => (isDetailsTopLevel(row) ? 'E1E1E3' : ''),
          width: 18
        },
        {
          key: `${key}TransactionType`,
          label: ' ',
          render: (row) =>
            formatTransaction(row?.accTypeId, Number(row?.[key] ?? 0))
              .transactionType,
          bold: (row) => isDetailsParent(row),
          fontSize: (row) => (isDetailsParent(row) ? 10 : 9),
          bgColor: (row) => (isDetailsTopLevel(row) ? 'E1E1E3' : ''),
          width: 6
        }
      ])
    ];

    // Must span every column the sheet actually has, or the title cell stops
    // reading as a header band: details carries Account No + Account Name + one cell per
    // derived amount key (up to fifteen), the summary its six decoration
    // columns (Account No + Account Name + the balances).
    // Details now emits TWO cells per amount key (value + Dr./Cr. side), so the
    // title band has to span twice the period count or it stops reading as a
    // header.
    const excelColCount = isDetailsView
      ? 2 + detailsAmountKeys.length * 2
      : decoration.length;

    // Title, then the date range, then a blank spacer row - the same three-row
    // shape TrialBalanceReportPreview uses.
    const topHeaders = [
      [
        {
          title: statementTitle,
          colspan: excelColCount,
          align: 'center',
          fontSize: 12,
          bold: true
        }
      ],
      [
        {
          title: currentYearDateRange,
          colspan: excelColCount,
          align: 'center',
          fontSize: 10
        }
      ],
      []
    ];

    exportStyledXL({
      topHeaders: topHeaders,
      treeData: isDetailsView ? (detailsData?.rows ?? []) : exportData,
      filename: getFormattedFileName(exportFileName),
      decorationStyle: isDetailsView ? detailsDecoration : decoration,
      // No account-number sequence on details: its computed rows (Gross Profit,
      // Net Profit) have no accountNo to build one from.
      // showSequence: !isDetailsView,
      showSequence: false,
      extraRow:
        !isDetailsView && queryParams?.reportType === 'IS' ? grantTotalRow : [],
      setIsLoading
    });
  };

  const tableColumns = [
    {
      text: 'Account No',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      fillColor: REPORT_PRIMARY_BG,
      border: [false, false, false, false]
    },
    {
      text: 'Account Name',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      fillColor: REPORT_PRIMARY_BG,
      border: [false, false, false, false]
    },
    {
      text: `Amount(${currentYearDateRange})`,
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      fillColor: REPORT_PRIMARY_BG,
      border: [false, false, false, false]
    },
    {
      text: previousYearDateRange
        ? `Amount(${previousYearDateRange})`
        : `Amount`,
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      fillColor: REPORT_PRIMARY_BG,
      border: [false, false, false, false]
    }
  ];

  const pdfTableDataRows = (items, level) => {
    const dataRow = items?.map(
      ({
        accountName,
        accountNo,
        parentAccountBalance,
        preParentAccountBalance,
        isParent,
        accTypeId,
        subTrees
      }) => {
        const currentRow = [
          {
            text: accountNo ? `${accountNo}` : '',
            bold: isParent?.toUpperCase() === 'P' ? true : false,
            fillColor: level === 0 ? '#e1e1e3' : ''
          },
          {
            text: accountName ? `${accountName}` : '',
            bold: isParent.toUpperCase() === 'P' ? true : false,
            alignment: '',
            fillColor: level === 0 ? '#e1e1e3' : '',
            margin: [level * 7 + (level === 0 ? 0 : level * 5), 0, 0, 0]
          },
          {
            text:
              // parentAccountBalance > 0
              //   ? amountFormatter(parentAccountBalance)
              //   : `(${amountFormatter(Math.abs(parentAccountBalance))})`,

              (() => {
                const { amount, transactionType } = formatTransaction(
                  accTypeId,
                  parentAccountBalance
                );
                return `${amount} ${transactionType}`;
              })(),

            bold: isParent.toUpperCase() === 'P' ? true : false,
            alignment: 'right',
            fillColor: level === 0 ? '#e1e1e3' : ''
          },
          {
            text:
              // preParentAccountBalance > 0
              //   ? amountFormatter(preParentAccountBalance)
              //   : `(${amountFormatter(Math.abs(preParentAccountBalance))})`,
              (() => {
                const { amount, transactionType } = formatTransaction(
                  accTypeId,
                  preParentAccountBalance
                );
                return `${amount} ${transactionType}`;
              })(),
            bold: isParent.toUpperCase() === 'P' ? true : false,
            alignment: 'right',
            fillColor: level === 0 ? '#e1e1e3' : ''
          }
        ];

        // Recursive call if subTrees are present
        const subRows =
          subTrees?.length > 0 ? pdfTableDataRows(subTrees, level + 1) : [];

        // Combine the current row with the results of the recursive call
        return [currentRow, ...subRows];
      }
    );

    // Flatten the array of arrays
    return dataRow.flat();
  };

  // Details PDF: one cell per shared amount key, so the export can never drift
  // from the on-screen columns. Indentation stands in for the tree, since a
  // pdfmake table has no expand/collapse.
  const pdfDetailsRows = (items, level = 0) =>
    (items ?? []).flatMap((item) => {
      const isParentRow = item?.isParent?.toLowerCase() === 'p';

      // No `border` override, unlike the summary's borderless style: with up to
      // fifteen columns a reader needs gridlines to track a row across the page.
      // pdfmake draws all four sides by default, coloured by the table's own
      // hLineColor/vLineColor.
      const row = [
        {
          text: item?.accountNo ?? '',
          bold: isParentRow
        },
        {
          text: `${'    '.repeat(level)}${item?.accountName ?? ''}`,
          bold: isParentRow
        },
        ...detailsAmountKeys.map((key) => ({
          text: formatDetailsAmount(item?.accTypeId, item?.[key]),
          alignment: 'right',
          bold: isParentRow
        }))
      ];

      return [row, ...pdfDetailsRows(item?.subTrees, level + 1)];
    });

  const detailsHeaderRow = [
    'Account No',
    'Account Name',
    ...detailsAmountLabels
  ].map(
    (label) => ({
      text: label,
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      fillColor: REPORT_PRIMARY_BG
    })
  );

  let tableBody = isDetailsView
    ? [detailsHeaderRow, ...pdfDetailsRows(detailsData?.rows)]
    : [
        tableColumns,
        // ...tableRows.map((item) => Object.values(item)),
        ...pdfTableDataRows(exportData, 0)
      ];

  if (!isDetailsView && queryParams?.reportType === 'IS') {
    tableBody.push([
      {
        text: `Net Profit / Loss :`,
        alignment: 'right',
        bold: true,
        colSpan: 2
      },
      {},
      {
        text: `${
          data?.data?.presentDifference >= 0
            ? `${amountFormatter(data?.data?.presentDifference ?? 0)} Dr.`
            : `${amountFormatter(
                Math.abs(data?.data?.presentDifference ?? 0)
              )} Cr.`
        }`,
        alignment: 'right',
        bold: true
      },
      {
        text: `${
          data?.data?.pastDifference >= 0
            ? `${amountFormatter(data?.data?.pastDifference ?? 0)} Dr.`
            : `${amountFormatter(Math.abs(data?.data?.pastDifference) ?? 0)} Cr.`
        }`,
        alignment: 'right',
        bold: true
      }
    ]);
  }

  const docDef = createDocDef(
    {
      // Landscape for the details report: it carries up to twelve month columns
      // plus Opening Balance and Full Year, which portrait cannot fit. The
      // summary's two amount columns stay portrait.
      pageOrientation: isDetailsView ? 'landscape' : 'portrait',
      content: [
        {
          fontSize: 8,
          table: {
            widths: ['*', 85, 85],
            body: [
              [
                {
                  text: statementHeading,
                  colSpan: 3,
                  alignment: 'center',
                  style: 'header'
                },
                {},
                {}
              ]
            ]
          },
          layout: {
            hLineColor: function (i, node) {
              return i === 0 || i === node.table.body.length ? 'black' : 'gray';
            },
            vLineColor: function (i, node) {
              return i === 0 || i === node.table.widths.length
                ? 'black'
                : 'gray';
            }
          }
        },
        { text: '.', color: '#fff' },
        {
          fontSize: 8,
          table: {
            headerRows: 1,
            // Details has a variable number of amount columns, so the widths
            // array has to match it cell-for-cell or pdfmake throws.
            widths: isDetailsView
              ? ['auto', '*', ...detailsAmountKeys.map(() => 'auto')]
              : ['auto', '*', 85, 85],
            body: tableBody
          },
          layout: {
            hLineColor: 'gray',
            vLineColor: 'gray'
          }
        }
      ]
    },
    titleText
  );

  const printPDF = (content, fileName) => {
    // pdfMake.createPdf(content).download(`${fileName + Date.now()}.pdf`);

    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(fileName)}.pdf`);
  };

  const printPDFprint = (content) => {
    pdfMake.createPdf(content, undefined, undefined, vfs_fonts).print();
  };

  const columns = useMemo(
    () => [
      {
        header: 'SL',
        accessorKey: 'sl',
        // size: 20,
        maxSize: 20,
        meta: { leafIcon: contraLeafIcon },
        // minSize: 100,
        enableSorting: false,
        enableGlobalFilter: false,
        enableColumnFilter: false
      },
      {
        header: 'Account No',
        accessorKey: 'accountNo',
        cell: ({ getValue, row }) => {
          const { isParent } = row?.original ?? {};
          return (
            <span
              style={
                isParent?.toLowerCase() === 'p' ? { fontWeight: '600' } : {}
              }>
              {getValue()}
            </span>
          );
        }
      },
      {
        header: 'Account Name',
        accessorKey: 'accountName',
        cell: ({ getValue, row }) => {
          const { isParent } = row?.original ?? {};
          return (
            <span
              style={
                isParent?.toLowerCase() === 'p' ? { fontWeight: '600' } : {}
              }>
              {getValue()}
            </span>
          );
        }
      },
      {
        accessorKey: 'parentAccountBalance',
        header: () => `Amount(${currentYearDateRange})`,
        cell: (info) => {
          const { accTypeId, parentAccountBalance, isParent } =
            info.row.original;
          const { amount, transactionType } = formatTransaction(
            accTypeId,
            parentAccountBalance
          );
          return (
            <span
              style={
                isParent?.toLowerCase() === 'p' ? { fontWeight: '600' } : {}
              }>
              {`${amount} ${transactionType}`}
            </span>
          );
        },
        meta: {
          align: 'right'
        }
        // info.getValue() > 0
        //   ? amountFormatter(info.getValue())
        //   : `(${amountFormatter(Math.abs(info.getValue()))})`
      },
      {
        accessorKey: 'preParentAccountBalance',
        header: () =>
          previousYearDateRange ? `Amount(${previousYearDateRange})` : `Amount`,
        cell: (info) => {
          const { accTypeId, preParentAccountBalance, isParent } =
            info.row.original;
          const { amount, transactionType } = formatTransaction(
            accTypeId,
            preParentAccountBalance
          );
          return (
            <span
              style={
                isParent?.toLowerCase() === 'p' ? { fontWeight: '600' } : {}
              }>
              {`${amount} ${transactionType}`}
            </span>
          );
        },
        meta: {
          align: 'right'
        }
        // info.getValue() > 0
        //   ? amountFormatter(info.getValue())
        //   : `(${amountFormatter(Math.abs(info.getValue()))})`
      }
    ],
    [currentYearDateRange, previousYearDateRange]
  );

  const { userData } = useUserContext();
  const availableBranches =
    userData?.userBranches
      ?.filter((b) => b?.branchTypeName === 'OperationalBranch')
      ?.map((b) => ({
        label: b?.branchName,
        value: b?.branchId,
        branchCurrency: b?.currencyCode
      })) ?? [];

  const activeBranch = getActiveBranch();
  const { isActiveBranchConsolidated } = useBranches();

  const actionIcons = [
    {
      icon: <FaList color="white" size={14} />,
      handler: (item) => {
        navigate(gl_summary_report_path, {
          state: {
            allFilters: {
              ...allFilters,
              glSummaryReportPageFilter: {
                // dateFilter: queryParams?.dateFilter,
                isIgnoreZero: queryParams?.isIgnoreZero,
                IsIgnoreClosingYear: queryParams?.isIgnoreClosingYear,
                currencyCode: queryParams?.currencyCode,
                accountNumber: item?.accountNo,
                accTypeId: item?.accTypeId,
                accountName: item?.accountName,
                chartOfAccountId: item?.accountId,
                fromDate: formatDate(item?.previousStartDate),
                toDate: formatDate(item?.transactionDate),
                branchIds: isActiveBranchConsolidated
                  ? availableBranches?.map((b) => b?.value)?.join(',')
                  : activeBranch?.branchId?.toString()
              },
              financialReportPageFilter: {
                ...queryParams,
                rowIdentity: item?.accountNo
              }
            },
            stepCounter: stepCounter + 1,
            goBackRoute: [...goBackRoute, location.pathname]
          }
        });
      },
      bgColor: 'btn-primary',
      tooltip: 'Summary',
      isShow: (row) => row?.original?.isParent?.toLowerCase() === 'c'
    }
  ];

  return (
    <div>
      {Object.values(queryParams).length > 0 ? (
        <div className="bg-white rounded">
          <div className="d-flex justify-content-end gap-2 mb-2 me-3">
           
            {!isDetailsView && (
              <>
                <CommonTooltip text={'Print'}>
                  <button
                    onClick={() =>
                      // exportPdfAndSaveAsync(reportRef, 'Trial Balance Preview')
                      printPDFprint(docDef, titleText)
                    }
                    className={`btn btn-success shadow sharp me-1`}
                    disabled={isLoading || financialDataLoading}>
                    <BsPrinter className="fs-3" />
                  </button>
                </CommonTooltip>

                <CommonTooltip text={'PDF'}>
                  <button
                    onClick={() =>
                      // exportPdfAndSaveAsync(reportRef, titleText)
                      printPDF(docDef, exportFileName)
                    }
                    className={`btn btn-success shadow sharp me-1`}
                    disabled={isLoading || financialDataLoading}>
                    <BsFiletypePdf className="fs-3" />
                  </button>
                </CommonTooltip>
              </>
            )}

            <CommonTooltip text={'Excel'}>
              <button
                onClick={handleExportExcel}
                className={`btn btn-info shadow sharp me-1`}
                disabled={isLoading || financialDataLoading}>
                <SiMicrosoftexcel className="fs-3" />
              </button>
            </CommonTooltip>
          </div>

          <div className="bg-white rounded px-3 py-4">
            <Table className="table-hover table-responsive">
              <thead className="thead-primary">
                <tr className="fs-4 fw-bold text-center">
                  <td className="text-center">{statementHeading}</td>
                </tr>
              </thead>
            </Table>

            {isDetailsView ? (
              <DataTable
                isLoading={financialDataLoading}
                columns={detailsColumns}
                data={detailsData?.rows ?? []}
                isTree={true}
                childKey="subTrees"
                isHeaderSticky={true}
                showColFilter={false}
                page={detailsPage}
                setPage={setDetailsPage}
                size={detailsSize}
                setSize={setDetailsSize}
                totalPages={detailsData?.totalPages}
                totalRecords={detailsData?.totalRecords}
                isExpanded
              />
            ) : (
              <DataTable
                isLoading={financialDataLoading}
                columns={columns}
                data={dataArr}
                footerRows={
                  queryParams?.reportType === 'BS'
                    ? []
                    : [
                        {
                          sl: '',
                          accountNo: '',
                          accountName: 'Net Profit / Loss :',
                          parentAccountBalance:
                            data?.data?.presentDifference >= 0
                              ? `${amountFormatter(data?.data?.presentDifference ?? 0)} Dr.`
                              : `${amountFormatter(
                                  Math.abs(data?.data?.presentDifference ?? 0)
                                )} Cr.`,
                          preParentAccountBalance:
                            data?.data?.pastDifference >= 0
                              ? `${amountFormatter(data?.data?.pastDifference ?? 0)} Dr.`
                              : `${amountFormatter(
                                  Math.abs(data?.data?.pastDifference) ?? 0
                                )} Cr.`
                        }
                      ]
                }
                isTree={true}
                childKey="subTrees"
                actionIcons={isActiveBranchConsolidated ? [] : actionIcons}
                isHeaderSticky={true}
                isFooterSticky={true}
                onFilteredDataChange={handleFilteredDataChange}
                showColFilter={false}
                canPaginate={false}
                  isExpanded

                {...(comeBackIdentity
                  ? {
                      highlightValue: comeBackIdentity,
                      highlightKey: 'accountNo'
                    }
                  : null)}
              />
            )}
          </div>
        </div>
      ) : (
        <div className="alert alert-info" role="alert">
          <p className="m-0 text-success text-center fs-5">
            Please filter to view <strong>financial</strong> data
          </p>
        </div>
      )}
    </div>
  );
};

export default FinancialReportPreview;
