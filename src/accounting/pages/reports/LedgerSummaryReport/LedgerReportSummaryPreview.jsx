import React, { useRef, useState, useEffect } from 'react';
import { Table } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';
import { FaList, FaRegListAlt } from 'react-icons/fa';

import { useLocation, useNavigate } from 'react-router-dom';
import { dateFormatter } from '../../../utilities/acc_dateFormatter';
import amountFormatter from '../../../utils/other-text';
import { API } from '../../../api/endpoints';
import CommonTooltip from '../../../components/common/CommonTooltip';
import useGET from '../../../hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import { exportStyledXL } from '../../../utils/exportXL';
import formatTransaction from '../transactionHelper';
import formatDate from '../../../utils/formatDate';
import { createDocDef } from '../../../utilities/pdfBaseConfiguration';
import { getFormattedFileName } from '../../../utils/commonFunc';
import { postingKeyTypes } from '../../../utils/constants';
import accountingAxiosInstance from '../../../utils/accountingAxiosInstance';
import DataTable from '../../../components/common/DataTable/DataTable';

//pdfMake
//importing pdfmake to generate our PDF file
// import pdfMake from 'pdfmake/build/pdfmake';
//importing the fonts whichever present inside vfs_fonts file
// import pdfFonts from 'pdfmake/build/vfs_fonts';
//importing custom fonts
// import { poppinsRegular, poppinsBold } from './customFont';

// pdfMake.vfs = pdfFonts.pdfMake.vfs;

// window.pdfMake.vfs['poppinsRegular'] = poppinsRegular;
// window.pdfMake.vfs['poppinsBold'] = poppinsBold;

import pdfMake from 'pdfmake/build/pdfmake.js';
import { vfs_fonts } from '../../../utilities/vfs_fonts';

// pdfMake.vfs = vfs_fonts;
// // eslint-disable-next-line no-import-assign
// pdfMake.fonts = {
//   poppins: {
//     normal: 'poppinsRegular',
//     bold: 'poppinsBold'
//   }
// };

const { LEDGER_SUM_TXT } = BREADCRUMB_TEXT.report;

const LedgerReportSummaryPreview = ({ params, specialParams = {} }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const reportRef = useRef();

  const locationState = useRef(location.state ?? {});
  const allFilters = locationState.current?.allFilters;
  const stepCounter = locationState.current?.stepCounter ?? 0;
  const goBackRoute = locationState.current?.goBackRoute ?? [];
  const comeBackIdentity = allFilters?.glSummaryReportPageFilter?.rowIdentity;

  // console.log(locationState);

  const [isLoading, setIsLoading] = useState(false);
  const [totalCr, setTotalCr] = useState(0);
  const [totalDr, setTotalDr] = useState(0);

  const queryParams = params;

  const { data, isLoading: ledgerDataLoading } = useGET(
    API.GetLedgerReportSummary,
    queryParams,
    Boolean(Object.values(queryParams).length)
  );

  const dataArr = data?.data?.length > 0 ? data?.data : [];

  const getCurrentBalance = (entry) => {
    const dr = parseFloat(entry?.totalDrAmount);
    const cr = parseFloat(entry?.totalCrAmount);

    return dr - cr;
  };

  const columns = [
    {
      header: 'SL',
      accessorKey: 'sl',
      size: 50,
      cell: ({ row }) => row.index + 1,
      enableSorting: false,
      enableGlobalFilter: false,
      enableColumnFilter: false
    },
    { header: 'Voucher Date', accessorKey: 'monthName', enableSorting: false },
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
  ];

  const titleText = 'General Ledger Summary Report';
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
      treeData: dataArr || [],
      filename: getFormattedFileName(titleText) || '',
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
      color: '#fff',
      fillColor: '#144BAB',
      border: [false, false, false, false]
    },
    {
      text: 'Dr Amount',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#144BAB',
      border: [false, false, false, false]
    },
    {
      text: 'Cr Amount',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#144BAB',
      border: [false, false, false, false]
    },
    {
      text: 'Current Balance',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#144BAB',
      border: [false, false, false, false]
    },
    {
      text: 'Cumulative Balance',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#144BAB',
      border: [false, false, false, false]
    }
  ];

  const tableRows = dataArr?.map(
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
      navigate('/general-ledger-report', {
        // navigate('/ledger-report', {
        state: {
          allFilters: {
            // dateFilter: queryParams?.dateFilter,
            // isIgnoreZero: queryParams?.isIgnoreZero,
            // isIgnoreClosingYear: queryParams?.isIgnoreClosingYear,

            ...allFilters,
            generalLedgerReportFilter: {
              // ledgerReportPageFilter: {
              accountNumber: queryParams?.accountNumber,
              accTypeId: queryParams?.accTypeId,
              accountName: queryParams?.accountName,

              chartOfAccountNumber: queryParams?.accountNumber,
              chartOfAccountName: queryParams?.accountName,
              chartOfAccountId: queryParams?.chartOfAccountId,

              fromDate: formatDate(firstDay),
              toDate: formatDate(lastDay),
              glType: 'c',

              filteringAccountType: 4,
              dateFilter: null,
              voucherCategoryId: null,

              profitCenterId: queryParams?.profitCenterId,
              financialCenterId: queryParams?.financialCenterId,
              businessCenterId: queryParams?.businessCenterId,
              departmentSetupId: queryParams?.departmentSetupId,

              currencyCode: queryParams?.currencyCode,
              branchIds: queryParams?.branchIds
            },
            glSummaryReportPageFilter: {
              ...queryParams,
              rowIdentity: item?.month
            }
          },
          stepCounter: stepCounter + 1,
          goBackRoute: [...goBackRoute, location.pathname]
        }
      });
    }
  };

  const handleSummaryBtnClick = async (item) => {
    const whoAmI = postingKeyTypes[specialParams?.reconGLFor];

    const response = await accountingAxiosInstance.get(
      `${pathMap.get(whoAmI)?.dropDownListEndPoint}?reconGlId=${specialParams?.reconGlId}`
    );
    const allAccIds = response?.data?.data?.map((item) => item.id) || [];

    const { firstDay, lastDay } = getFirstAndLastDayOfMonth(
      item?.year,
      item?.month - 1
    );

    const indicatorWiseReportFilter = {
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

    navigate(pathMap.get(whoAmI)?.routePath, {
      state: {
        allFilters: {
          // dateFilter: queryParams?.dateFilter,
          // isIgnoreZero: queryParams?.isIgnoreZero,
          // isIgnoreClosingYear: queryParams?.isIgnoreClosingYear,

          ...allFilters,
          indicatorWiseReportFilter: indicatorWiseReportFilter,
          glSummaryReportPageFilter: {
            ...queryParams,
            rowIdentity: item?.month
          }
        },
        stepCounter: stepCounter + 1,
        goBackRoute: [...goBackRoute, location.pathname]
      }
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
    }
    // {
    //   icon: <FaRegListAlt color="white" size={14} />,
    //   handler: handleSummaryBtnClick,
    //   bgColor: 'btn-primary',
    //   tooltip: 'Summary',
    //   isShow: ({ original: item = {} }) =>
    //     !!(specialParams?.isReconGL && Number(item?.year))
    // }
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
                onClick={() => printPDF(docDef, LEDGER_SUM_TXT)}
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
              actionIcons={actionIcons}
              isHeaderSticky={true}
              isFooterSticky={true}
              canPaginate={false}
              showColFilter={false}
              {...(comeBackIdentity
                ? {
                    highlightValue: comeBackIdentity,
                    highlightKey: 'month'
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

