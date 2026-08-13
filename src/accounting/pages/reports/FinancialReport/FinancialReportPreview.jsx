import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import { Table } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';
import { useNavigate, useLocation } from 'react-router-dom';

import { API } from '@accounting/api/endpoints';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import useGET from '@accounting/hooks/use-get.hook';
import amountFormatter from '@accounting/utils/other-text';
import formatTransaction from '../transactionHelper';
import { FaList } from 'react-icons/fa';
import formatDate from '@accounting/utils/formatDate';
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import {
  REPORT_PRIMARY_BG,
  REPORT_PRIMARY_TEXT
} from '@accounting/utils/reportTheme';

//pdfMake
// import pdfMake from 'pdfmake/build/pdfmake';
// import pdfFonts from 'pdfmake/build/vfs_fonts';
// import { poppinsRegular, poppinsBold } from './customFont';

// pdfMake.vfs = pdfFonts.pdfMake.vfs;
// window.pdfMake.vfs['poppinsRegular'] = poppinsRegular;
// window.pdfMake.vfs['poppinsBold'] = poppinsBold;

import pdfMake from 'pdfmake/build/pdfmake.js';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import {
  getFormattedFileName,
  withoutEmptyValues
} from '@accounting/utils/commonFunc';
import { gl_summary_report_path } from '@accounting/utilities/pathName';
import { formatDateWithMonth } from '@accounting/utilities/acc_dateFormatter';
import DataTable from '@accounting/components/common/DataTable/DataTable';

// TEMP mock responses - see USE_DETAILS_MOCK below.
import detailsActualMock from './Details_actual.json';
import detailsMonthlyMock from './Details_monthly.json';
import incomeStatementDetailsMock from './sample.json';
import { exportStyledXL } from '@accounting/utils/exportXL';
import useBranches from '../useBranches';
import { getActiveBranch } from '@/utilities/localStorage';
import { useUserContext } from '@/context/UserProvider';

// TEMP (backend not ready): serve the month-wise details report from the two
// sample responses committed next to this file instead of calling
// BalanceSheetMonthWiseDetails. Flip to false to go back to the live request -
// nothing else needs changing, the endpoint and its param mapping are already
// wired below.
//
// REVERT: set USE_DETAILS_MOCK = false and delete the two imports plus
// Details_monthly.json / Details_actual.json.
const USE_DETAILS_MOCK = false;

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

  // Both tabs have two reports behind one filter; `reportView` is set by
  // CreateFinancialReport and is what picks the endpoint here.
  const isBalanceSheet = queryParams?.reportType === 'BS';
  const isDetailsView = queryParams?.reportView === 'details';

  // Details is server-paginated (the summary is not), so it owns its own page
  // state rather than sharing anything with the summary view.
  const [detailsPage, setDetailsPage] = useState(1);
  const [detailsSize, setDetailsSize] = useState(10);

  // Both details endpoints take the filter's OWN date keys, exactly as their
  // summary counterparts do - nothing is renamed. The only difference is that
  // the Income Statement is a date range while the Balance Sheet is a single
  // point in time and so has no from-date.
  const detailsParams = {
    currentToDate: queryParams?.currentToDate,
    ...(isBalanceSheet
      ? {}
      : { currentFromDate: queryParams?.currentFromDate }),
    BranchIds: queryParams?.branchIds,
    // Same key and same value the summary request sends. The filter already
    // omits it when the active branch's own currency is selected (see
    // toReportPayloadCurrency), so undefined here means "as booked" and axios
    // drops the param.
    currencyCode: queryParams?.currencyCode,
    ViewType: queryParams?.ViewType,
    // Not in use yet. Neither filter collects isWithRectifyingEntries, so this
    // only ever sent a hardcoded false - worse than omitting it. REVERT: add the
    // checkbox to the Balance Sheet / Income Statement "Others" fieldset (Trial
    // Balance has one to copy), then uncomment.
    // IsWithRectifyingEntries: Boolean(queryParams?.isWithRectifyingEntries),
    PageNumber: detailsPage,
    PageSize: detailsSize
  };

  const summaryEndpoint = isBalanceSheet
    ? API.GetBalanceSheetReport
    : API.GetIncomeStatementReport;

  const detailsEndpoint = isBalanceSheet
    ? API.GetBalanceSheetMonthWiseDetails
    : API.GetIncomeStatementMonthWiseDetails;

  // TEMP: details reads a committed sample instead of calling the API.
  const isDetailsMocked = isDetailsView && USE_DETAILS_MOCK;

  const { data, isFetching: financialDataLoading } = useGET(
    isDetailsView ? detailsEndpoint : summaryEndpoint,
    isDetailsView ? detailsParams : queryParams,
    // The summary request is untouched; only the details one is held back.
    Boolean(Object.values(queryParams).length) && !isDetailsMocked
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
    queryParams?.currencyCode
  ]);

  // Which sample stands in for the response. The Balance Sheet has one per
  // ViewType so switching Monthly/Actual still changes what renders; the Income
  // Statement only has a Monthly sample, so both view types show it.
  const detailsMock = !isBalanceSheet
    ? incomeStatementDetailsMock
    : queryParams?.ViewType === 'Actual'
      ? detailsActualMock
      : detailsMonthlyMock;

  const detailsData = isDetailsView
    ? (isDetailsMocked ? detailsMock : data)?.data
    : null;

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

    const amountCell = (info) => {
      const value = info.getValue();
      return value === null || value === undefined
        ? ''
        : amountFormatter(value);
    };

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
        enableSorting: false,
        enableGlobalFilter: false,
        enableColumnFilter: false
      },
      {
        header: 'Particulars',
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

  const titleText = 'Financial Report';
  const dataArr = data?.data?.chartofAccountTree || [];
  const exportData = filterFinancialTree(dataArr, globalFilter);

  const handleExportExcel = () => {
    const decoration = [
      {
        key: 'accountName',
        label: 'Particulars',
        bold: (row) => row.isParent?.toUpperCase() === 'P',
        fontSize: (row) => (row.isParent?.toUpperCase() === 'P' ? 10 : 9),
        bgColor: (row) => (row.level === 0 ? 'E1E1E3' : ''),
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
        bold: (row) => row.isParent?.toUpperCase() === 'P',
        fontSize: (row) => (row.isParent?.toUpperCase() === 'P' ? 10 : 9),
        bgColor: (row) => (row.level === 0 ? 'E1E1E3' : ''),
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
        bold: (row) => row.isParent?.toUpperCase() === 'P',
        fontSize: (row) => (row.isParent?.toUpperCase() === 'P' ? 10 : 9),
        bgColor: (row) => (row.level === 0 ? 'E1E1E3' : ''),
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
        bold: (row) => row.isParent?.toUpperCase() === 'P',
        fontSize: (row) => (row.isParent?.toUpperCase() === 'P' ? 10 : 9),
        bgColor: (row) => (row.level === 0 ? 'E1E1E3' : ''),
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
        bold: (row) => row.isParent?.toUpperCase() === 'P',
        fontSize: (row) => (row.isParent?.toUpperCase() === 'P' ? 10 : 9),
        bgColor: (row) => (row.level === 0 ? 'E1E1E3' : ''),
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
    const detailsDecoration = [
      {
        key: 'accountName',
        label: 'Particulars',
        bold: (row) => row.isParent?.toUpperCase() === 'P',
        fontSize: (row) => (row.isParent?.toUpperCase() === 'P' ? 10 : 9),
        bgColor: (row) => (row.level === 0 ? 'E1E1E3' : ''),
        width: 40
      },
      ...detailsAmountKeys.map((key, index) => ({
        key,
        label: detailsAmountLabels[index],
        render: (row) => Number(row?.[key] ?? 0),
        format: '#,##0.00',
        bold: (row) => row.isParent?.toUpperCase() === 'P',
        fontSize: (row) => (row.isParent?.toUpperCase() === 'P' ? 10 : 9),
        bgColor: (row) => (row.level === 0 ? 'E1E1E3' : ''),
        width: 18
      }))
    ];

    // Must span every column the sheet actually has, or the title cell stops
    // reading as a header band: details carries Particulars + one cell per
    // derived amount key (up to fifteen), the summary its five decoration
    // columns plus the Account Sequence one that showSequence adds.
    const excelColCount = isDetailsView
      ? 1 + detailsAmountKeys.length
      : decoration.length + 1;

    // Title, then the date range, then a blank spacer row - the same three-row
    // shape TrialBalanceReportPreview uses.
    const topHeaders = [
      [
        {
          title: isBalanceSheet
            ? 'Statement of Financial Position'
            : 'Statement of Profit or Loss and Other Comprehensive Income',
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
      filename: getFormattedFileName(titleText),
      decorationStyle: isDetailsView ? detailsDecoration : decoration,
      // No account-number sequence on details: its computed rows (Gross Profit,
      // Net Profit) have no accountNo to build one from.
      showSequence: !isDetailsView,
      extraRow:
        !isDetailsView && queryParams?.reportType === 'IS' ? grantTotalRow : [],
      setIsLoading
    });
  };

  const tableColumns = [
    {
      text: 'Particulars',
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
          text: `${'    '.repeat(level)}${item?.accountName ?? ''}`,
          bold: isParentRow
        },
        ...detailsAmountKeys.map((key) => ({
          text:
            item?.[key] === null || item?.[key] === undefined
              ? ''
              : amountFormatter(item[key]),
          alignment: 'right',
          bold: isParentRow
        }))
      ];

      return [row, ...pdfDetailsRows(item?.subTrees, level + 1)];
    });

  const detailsHeaderRow = ['Particulars', ...detailsAmountLabels].map(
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
        bold: true
      },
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
                  text: `${
                    (queryParams?.reportType === 'BS'
                      ? 'Statement of Financial Position '
                      : 'Statement of Profit or Loss and Other Comprehensive Income for the period from ') +
                    currentYearDateRange
                  }`,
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
              ? ['*', ...detailsAmountKeys.map(() => 'auto')]
              : ['*', 85, 85],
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
        // minSize: 100,
        enableSorting: false,
        enableGlobalFilter: false,
        enableColumnFilter: false
      },
      {
        header: 'Particulars',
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
                  printPDF(docDef, titleText)
                }
                className={`btn btn-success shadow sharp me-1`}
                disabled={isLoading || financialDataLoading}>
                <BsFiletypePdf className="fs-3" />
              </button>
            </CommonTooltip>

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
                  <td className="text-center">
                    {(queryParams?.reportType === 'BS'
                      ? 'Statement of Financial Position '
                      : 'Statement of Profit or Loss and Other Comprehensive Income for the period from ') +
                      currentYearDateRange}
                  </td>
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
                actionIcons={actionIcons}
                isHeaderSticky={true}
                isFooterSticky={true}
                onFilteredDataChange={handleFilteredDataChange}
                showColFilter={false}
                canPaginate={false}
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
