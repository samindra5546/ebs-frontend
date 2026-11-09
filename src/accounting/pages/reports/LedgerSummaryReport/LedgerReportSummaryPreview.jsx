// --- third-party packages ---
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import pdfMake from 'pdfmake/build/pdfmake.js';
import { Table } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { FaList, FaRegListAlt } from 'react-icons/fa';
import { SiMicrosoftexcel } from 'react-icons/si';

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
import useReportNavigation from '@accounting/hooks/useReportNavigation';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import accountingAxiosInstance from '@accounting/utils/accountingAxiosInstance';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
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

// --- local ---
import formatTransaction from '../transactionHelper';
import useBranches from '../useBranches';

const { LEDGER_SUM_TXT } = BREADCRUMB_TEXT.report;

const monthRowKey = (item) =>
  Number(item?.year) ? `${item.year}-${item.month}` : null;

const LedgerReportSummaryPreview = ({ params, specialParams = {} }) => {
  const { rowIdentity: comeBackIdentity, navigateTo } = useReportNavigation(
    'glSummaryReportPageFilter'
  );

  const { activeBranch, isActiveBranchConsolidated } = useBranches();

  const reportRef = useRef();
  const [isLoading, setIsLoading] = useState(false);
  const [totalCr, setTotalCr] = useState(0);
  const [totalDr, setTotalDr] = useState(0);
  const [globalFilter, setGlobalFilter] = useState('');

  const handleFilteredDataChange = useCallback((_data, _filters, search) => {
    setGlobalFilter(search ?? '');
  }, []);

  // No column defines a filterFn here (showColFilter is also false), so the
  // only live filter on this page is the global "Search all columns..." box.
  const globalSearchableKeys = [
    'monthName',
    'totalDrAmount',
    'totalCrAmount',
    'runningBalance'
  ];

  const matchesGlobalFilter = (item, search) => {
    if (!search?.trim()) return true;
    const lowerSearch = search.trim().toLowerCase();
    return globalSearchableKeys.some((key) =>
      item?.[key]?.toString().toLowerCase().includes(lowerSearch)
    );
  };

  const queryParams = useMemo(() => withoutEmptyValues(params), [params]);

  const { data, isLoading: ledgerDataLoading } = useGET(
    API.GetLedgerReportSummary,
    queryParams,
    Boolean(Object.values(queryParams).length)
  );

  // `rowKey` = "<year>-<month>": the row to highlight on return from a
  // drill-down. `month` alone repeats across years (March 2025 and March 2026
  // are both 3) and DataTable highlights the FIRST match, so it is keyed by
  // both (2026-11-09). Rows without a year (Opening Balance) get none; neither
  // drill-down button shows on them. Exports list their keys explicitly, so the
  // extra key never reaches the Excel / PDF.
  const dataArr = useMemo(
    () =>
      data?.data?.length > 0
        ? data.data.map((row) => ({ ...row, rowKey: monthRowKey(row) }))
        : [],
    [data]
  );
  const exportData = dataArr.filter((row) =>
    matchesGlobalFilter(row, globalFilter)
  );

  const getCurrentBalance = useCallback((entry) => {
    const dr = parseFloat(entry?.totalDrAmount);
    const cr = parseFloat(entry?.totalCrAmount);

    return dr - cr;
  }, []);

  const columns = useMemo(
    () => [
      {
        header: 'SL',
        accessorKey: 'sl',
        size: 50,
        cell: ({ row }) => row.index + 1,
        enableSorting: false,
        enableGlobalFilter: false,
        enableColumnFilter: false
      },
      {
        header: 'Voucher Date',
        accessorKey: 'monthName',
        enableSorting: false
      },
      {
        header: 'Dr Amount',
        accessorKey: 'totalDrAmount',
        cell: ({ getValue }) => amountFormatter(Math.abs(getValue())),
        meta: {
          align: 'right'
        },
        enableSorting: false
      },
      {
        header: 'Cr Amount',
        accessorKey: 'totalCrAmount',
        cell: ({ getValue }) => amountFormatter(Math.abs(getValue())),
        meta: {
          align: 'right'
        },
        enableSorting: false
      },
      {
        header: 'Current Balance',
        accessorKey: 'runningBalance',
        id: 'curBal',
        cell: ({ row }) => {
          const balance = getCurrentBalance(row?.original);
          const { amount, transactionType } = formatTransaction(
            queryParams?.['accTypeId'],
            balance
          );
          return `${amount} ${transactionType}`;
        },
        meta: {
          align: 'right'
        },
        enableSorting: false
      },
      {
        header: 'Cumulative Balance',
        accessorKey: 'runningBalance',
        id: 'cumulativeBal',
        cell: ({ getValue }) => {
          const { amount, transactionType } = formatTransaction(
            queryParams?.['accTypeId'],
            getValue()
          );
          return `${amount} ${transactionType}`;
        },
        meta: {
          align: 'right'
        },
        enableSorting: false
      }
    ],
    [getCurrentBalance, queryParams]
  );

  const displayCurrency = resolveDisplayCurrency(
    queryParams?.currencyCode,
    activeBranch?.currencyCode
  );
  const baseTitleText = 'General Ledger Summary Report';
  const titleText = withCurrencyInTitle(baseTitleText, displayCurrency);
  const exportFileName = withCurrencyInFileName(baseTitleText, displayCurrency);
  const subTitleAccNo = `Account No: ${queryParams?.['accountNumber'] || ''}`;
  const subTitleAccName = `Account Name: ${queryParams?.['accountName'] || ''}`;
  const subTitleDateRange = `Date Range: ${dateFormatter(queryParams?.fromDate) || ''} - ${dateFormatter(queryParams?.toDate) || ''}`;

  const handleExportExcel = () => {
    const topHeaders = [
      [
        {
          title: titleText,
          colspan: 7,
          align: 'center',
          fontSize: 12,
          bold: true
        }
      ],
      [
        {
          title: subTitleAccNo,
          colspan: 1,
          align: 'left',
          fontSize: 10
        },
        {
          title: subTitleAccName,
          colspan: 3,
          fontSize: 10,
          align: 'center'
        },
        {
          title: subTitleDateRange,
          colspan: 3,
          align: 'right',
          fontSize: 10
        }
      ],
      []
    ];

    const decoration = [
      {
        key: 'monthName',
        label: 'Voucher Date',
        width: 40,
        extra: {
          bold: true,
          fontSize: 10,
          align: 'right'
        }
      },
      {
        key: 'totalDrAmount',
        label: 'Dr. Amount',
        render: (row) => Math.abs(row?.totalDrAmount || 0),
        format: '#,##0.00',
        width: 30
      },
      {
        key: 'totalCrAmount',
        label: 'Cr. Amount',
        render: (row) => Math.abs(row?.totalCrAmount || 0),
        format: '#,##0.00',
        width: 30
      },
      {
        key: 'currentBal',
        label: 'Current Balance',
        render: (row) => Math.abs(getCurrentBalance(row) || 0),
        format: '#,##0.00',
        width: 30
      },
      {
        key: 'currentType',
        label: ' ',
        render: (row) => {
          const { transactionType } = formatTransaction(
            queryParams?.['accTypeId'],
            getCurrentBalance(row)
          );
          return transactionType;
        }
      },
      {
        key: 'runningBalance',
        label: 'Cumulative Balance',
        render: (row) => Math.abs(row?.runningBalance || 0),
        format: '#,##0.00',
        width: 30
      },
      {
        key: 'cumulativeType',
        label: ' ',
        render: (row) => {
          const { transactionType } = formatTransaction(
            queryParams?.['accTypeId'],
            row?.runningBalance
          );
          return transactionType;
        }
      }
    ];

    const grandTotalRow = [
      {
        monthName: 'Grand Total: ',
        totalDrAmount: Math.abs(totalDr || 0),
        totalCrAmount: Math.abs(totalCr || 0),
        currentBal: Math.abs(totalDr + totalCr || 0),
        currentType: formatTransaction(0, totalDr + totalCr).transactionType,
        runningBalance: '',
        cumulativeType: ''
      }
    ];

    exportStyledXL({
      topHeaders: topHeaders,
      treeData: exportData || [],
      filename: getFormattedFileName(exportFileName) || '',
      decorationStyle: decoration,
      extraRow: grandTotalRow,
      setIsLoading
    });
  };

  const tableColumns = [
    {
      text: 'Voucher Date',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      fillColor: REPORT_PRIMARY_BG,
      border: [false, false, false, false]
    },
    {
      text: 'Dr Amount',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      fillColor: REPORT_PRIMARY_BG,
      border: [false, false, false, false]
    },
    {
      text: 'Cr Amount',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      fillColor: REPORT_PRIMARY_BG,
      border: [false, false, false, false]
    },
    {
      text: 'Current Balance',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      fillColor: REPORT_PRIMARY_BG,
      border: [false, false, false, false]
    },
    {
      text: 'Cumulative Balance',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      fillColor: REPORT_PRIMARY_BG,
      border: [false, false, false, false]
    }
  ];

  const tableRows = exportData?.map(
    ({ monthName, runningBalance, totalCrAmount, totalDrAmount }) => {
      const { transactionType: currentType, amount: currentAmount } =
        formatTransaction(
          queryParams?.['accTypeId'],
          getCurrentBalance({ totalCrAmount, totalDrAmount })
        );

      const { transactionType, amount } = formatTransaction(
        queryParams?.['accTypeId'],
        runningBalance
      );

      return {
        monthName: monthName || '',
        drAmount: totalDrAmount > 0 ? amountFormatter(totalDrAmount) : 0,
        crAmount:
          totalCrAmount < 0 ? amountFormatter(Math.abs(totalCrAmount)) : 0,
        currentBalance: currentAmount ? `${currentAmount} ${currentType}` : '',
        runningBalance: amount ? `${amount} ${transactionType}` : ''
      };
    }
  );

  const tableBody = [
    tableColumns,
    ...tableRows.map((item) => [
      {
        text: item['monthName'],
        alignment: ''
      },
      {
        text: item['drAmount'],
        alignment: 'right'
      },
      {
        text: item['crAmount'],
        alignment: 'right'
      },
      {
        text: `${item['currentBalance']}`,
        alignment: 'right'
      },
      {
        text: `${item['runningBalance']}`,
        alignment: 'right'
      }
    ]),
    [
      {
        text: 'Grand Total: ',
        alignment: 'right',
        bold: true
      },
      {
        text: amountFormatter(totalDr),
        alignment: 'right',
        bold: true
      },
      {
        text: amountFormatter(Math.abs(totalCr)),
        alignment: 'right',
        bold: true
      },
      {
        text: `${formatTransaction(0, totalCr + totalDr)?.amount} ${formatTransaction(0, totalCr + totalDr)?.transactionType}`,
        alignment: 'right',
        bold: true
      },
      {}
    ]
  ];

  const docDef = createDocDef({
    content: [
      {
        fontSize: 8,
        table: {
          widths: ['*', '*', '*', '*', '*', '*', '*', '*'],
          body: [
            [
              {
                text: titleText,
                colSpan: 8,
                alignment: 'center',
                style: 'header'
              },
              {},
              {},
              {},
              {},
              {},
              {},
              {}
            ],
            [
              {
                text: subTitleAccNo,
                alignment: 'left',
                colSpan: 2
              },
              {},
              {
                text: subTitleAccName,
                alignment: 'center',
                colSpan: 3
              },
              {},
              {},
              {
                text: subTitleDateRange,
                alignment: 'right',
                colSpan: 3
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
            return i === 0 || i === node.table.widths.length ? 'black' : 'gray';
          }
        }
      },
      { text: '.', color: '#fff' },
      {
        // layout: 'lightHorizontalLines', // optional
        fontSize: 8,
        table: {
          headerRows: 1,
          widths: ['*', '*', '*', '*', '*'],
          body: tableBody
        },
        layout: {
          // hLineWidth: function (i, node) {
          //   return i === 0 || i === node.table.body.length ? 2 : 1;
          // },
          // vLineWidth: function (i, node) {
          //   return i === 0 || i === node.table.widths.length ? 2 : 1;
          // },
          // hLineColor: function (i, node) {
          //   return i === 0 || i === node.table.body.length ? 'black' : 'gray';
          // },
          // vLineColor: function (i, node) {
          //   return i === 0 || i === node.table.widths.length ? 'black' : 'gray';
          // },
          hLineColor: 'gray',
          vLineColor: 'gray'
          // hLineStyle: function (i, node) { return {dash: { length: 10, space: 4 }}; },
          // vLineStyle: function (i, node) { return {dash: { length: 10, space: 4 }}; },
          // paddingLeft: function(i, node) { return 4; },
          // paddingRight: function(i, node) { return 4; },
          // paddingTop: function(i, node) { return 2; },
          // paddingBottom: function(i, node) { return 2; },
          // fillColor: function (rowIndex, node, columnIndex) { return null; }
        }
      }
    ]
  });

  const printPDFprint = (content) => {
    pdfMake.createPdf(content, undefined, undefined, vfs_fonts).print();
  };

  const printPDF = (content, fileName) => {
    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(fileName)}.pdf`);
  };

  const getFirstAndLastDayOfMonth = (year, month) => {
    let firstDay = new Date(year, month, 1);
    let lastDay = new Date(year, month + 1, 0);

    const fromDate = queryParams?.fromDate
      ? new Date(queryParams.fromDate)
      : null;
    const toDate = queryParams?.toDate ? new Date(queryParams.toDate) : null;

    if (fromDate && firstDay < fromDate) firstDay = fromDate;
    if (toDate && lastDay > toDate) lastDay = toDate;

    return { firstDay, lastDay };
  };

  const pathMap = new Map([
    [
      1,
      {
        routePath: '/supplier-wise-summary-report',
        dropDownListEndPoint: API.SUPPLIER_DD
      }
    ],
    [
      2,
      {
        routePath: '/customer-wise-summary-report',
        dropDownListEndPoint: API.CUSTOMER_DD
      }
    ],
    [
      3,
      {
        routePath: '/bank-account-wise-summary-report',
        dropDownListEndPoint: API.DROPDOWN_ACCOUNT
      }
    ]
  ]);

  const handleLedgerBtnClick = (item) => {
    const { firstDay, lastDay } = getFirstAndLastDayOfMonth(
      item?.year,
      item?.month - 1
    );
    if (item?.monthName !== 'Opening Balance') {
      navigateTo('/general-ledger-report', {
        targetFilterKey: 'generalLedgerReportFilter',
        targetFilters: {
          ...queryParams,
          chartOfAccountNumber: queryParams?.accountNumber,
          chartOfAccountName: queryParams?.accountName,
          fromDate: formatDate(firstDay),
          toDate: formatDate(lastDay),
          glType: 'c',
          filteringAccountType: 4,
          dateFilter: null,
          voucherCategoryId: null
        },
        selfFilters: { ...queryParams, ...specialParams },
        selfRowIdentity: item?.rowKey
      });
    }
  };

  const handleSummaryBtnClick = async (item) => {
    const whoAmI = specialParams?.reconGLFor;

    const response = await accountingAxiosInstance.get(
      `${pathMap.get(whoAmI)?.dropDownListEndPoint}?reconGlId=${specialParams?.reconGlId}`
    );
    const allAccIds = response?.data?.data?.map((item) => item.id) || [];

    const { firstDay, lastDay } = getFirstAndLastDayOfMonth(
      item?.year,
      item?.month - 1
    );

    const indicatorWiseReportFilter = {
      ...queryParams,
      isIgnoreZero: true,
      statementType: specialParams?.statementType,
      coaName: queryParams?.accountName,
      coaNumber: queryParams?.accountNumber,
      accountIds: allAccIds,
      reconGlId: specialParams?.reconGlId,
      reconGLFor: whoAmI,
      fromDate: formatDate(firstDay),
      toDate: formatDate(lastDay),
      pageNumber: 1,
      pageSize: 20
    };

    navigateTo(pathMap.get(whoAmI)?.routePath, {
      targetFilterKey: 'indicatorWiseReportFilter',
      targetFilters: indicatorWiseReportFilter,
      selfFilters: { ...queryParams, ...specialParams },
      selfRowIdentity: item?.rowKey
    });
  };

  const actionIcons = [
    {
      icon: <FaList color="white" size={14} />,
      handler: handleLedgerBtnClick,
      bgColor: 'btn-primary',
      tooltip: 'Ledger',
      isShow: ({ original: item = {} }) => {
        if (Number(item?.year)) {
          return true;
        }
        return false;
      }
    },
    {
      icon: <FaRegListAlt color="white" size={14} />,
      handler: handleSummaryBtnClick,
      bgColor: 'btn-primary',
      tooltip: 'Summary',
      isShow: ({ original: item = {} }) =>
        !!(specialParams?.isReconGL && Number(item?.year))
    }
  ];

  const calculateTotals = (data) => {
    let totalDr = 0;
    let totalCr = 0;

    data?.forEach((transaction) => {
      totalDr += Math.abs(Number(transaction.totalDrAmount) ?? 0);
      totalCr += Math.abs(Number(transaction.totalCrAmount) ?? 0);
    });

    return {
      totalDr,
      totalCr: -totalCr
    };
  };

  useEffect(() => {
    const { totalDr, totalCr } = calculateTotals(data?.data);
    setTotalCr(totalCr);
    setTotalDr(totalDr);
  }, [data]);

  return (
    <div>
      {Object.values(queryParams).length > 0 ? (
        <div className="bg-white rounded">
          <div className="d-flex justify-content-end gap-2 mb-2 me-3">
            <CommonTooltip text={'Print'}>
              <button
                onClick={() => printPDFprint(docDef, LEDGER_SUM_TXT)}
                className={`btn btn-success shadow sharp me-1`}
                disabled={isLoading || ledgerDataLoading}>
                <BsPrinter className="fs-3" />
              </button>
            </CommonTooltip>

            <CommonTooltip text={'PDF'}>
              <button
                onClick={() => printPDF(docDef, exportFileName)}
                className={`btn btn-success shadow sharp me-1`}
                disabled={isLoading || ledgerDataLoading}>
                <BsFiletypePdf className="fs-3" />
              </button>
            </CommonTooltip>

            <CommonTooltip text={'Excel'}>
              <button
                onClick={handleExportExcel}
                className={`btn btn-info shadow sharp me-1`}
                disabled={isLoading || ledgerDataLoading}>
                <SiMicrosoftexcel className="fs-3" />
              </button>
            </CommonTooltip>
          </div>

          <div ref={reportRef} className="bg-white rounded px-3 py-4">
            {/* --- Header Table --- */}
            <Table className=" table-hover table-responsive">
              <thead className="thead-white "></thead>
              <thead>
                <tr className="fs-4 fw-bold text-center">
                  <td colSpan={6} className="text-center">
                    {titleText}
                  </td>
                </tr>

                <tr className=" ">
                  <td className="p-2  text-start">
                    Account No: {queryParams?.['accountNumber']}{' '}
                  </td>
                  <td className="p-2  text-center">
                    Account Name: {queryParams?.['accountName'] || ''}
                  </td>
                  <td className="p-2 text-end ">
                    Date Range:{' '}
                    {`${dateFormatter(queryParams?.fromDate) || ''} - ${dateFormatter(queryParams?.toDate) || ''}`}
                  </td>
                </tr>
              </thead>
            </Table>

            {/* --- Data Table --- */}
            <DataTable
              isLoading={ledgerDataLoading}
              columns={columns}
              data={dataArr ?? []}
              footerRows={[
                {
                  sl: '',
                  monthName: 'Grand Total: ',
                  totalDrAmount: amountFormatter(totalDr),
                  totalCrAmount: amountFormatter(Math.abs(totalCr)),
                  curBal: (() => {
                    const { amount, transactionType } =
                      formatTransaction(0, totalDr + totalCr) || {};
                    return `${amount} ${transactionType}`;
                  })(),
                  cumulativeBal: ''
                }
              ]}
              actionIcons={isActiveBranchConsolidated ? [] : actionIcons}
              isHeaderSticky={true}
              isFooterSticky={true}
              canPaginate={false}
              onFilteredDataChange={handleFilteredDataChange}
              showColFilter={false}
              {...(comeBackIdentity
                ? {
                    highlightValue: comeBackIdentity,
                    highlightKey: 'rowKey'
                  }
                : null)}
            />
          </div>
        </div>
      ) : (
        <div className="alert alert-info" role="alert">
          <p className="m-0 text-success text-center fs-5">
            Please filter to view <strong>GL summary</strong> data
          </p>
        </div>
      )}
    </div>
  );
};

export default LedgerReportSummaryPreview;
