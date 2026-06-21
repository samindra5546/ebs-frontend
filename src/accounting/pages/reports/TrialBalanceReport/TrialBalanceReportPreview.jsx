import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Table } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';

import { dateFormatter } from '../../../utilities/acc_dateFormatter';
import { API } from '../../../api/endpoints';
import CommonTooltip from '../../../components/common/CommonTooltip';
import useGET from '../../../hooks/use-get.hook';

import amountFormatter from '../../../utils/other-text';
import formatTransaction from '../transactionHelper';

import { createDocDef } from '../../../utilities/pdfBaseConfiguration';
import { getFormattedFileName } from '../../../utils/commonFunc';
import { FaList, FaRegListAlt } from 'react-icons/fa';
import { useLocation, useNavigate } from 'react-router-dom';
import { gl_summary_report_path } from '../../../utilities/pathName';
import formatDate from '../../../utils/formatDate';
import accountingAxiosInstance from '../../../utils/accountingAxiosInstance';
import DataTable from '../../../components/common/DataTable/DataTable';
import { exportStyledXL } from '../../../utils/exportXL';

import pdfMake from 'pdfmake/build/pdfmake.js';
import { vfs_fonts } from '../../../utilities/vfs_fonts';

//pdfMake
// import pdfMake from 'pdfmake/build/pdfmake';
// import pdfFonts from 'pdfmake/build/vfs_fonts';
// import { poppinsRegular, poppinsBold } from './customFont';

// pdfMake.vfs = pdfFonts.pdfMake.vfs;
// window.pdfMake.vfs['poppinsRegular'] = poppinsRegular;
// window.pdfMake.vfs['poppinsBold'] = poppinsBold;

const TrialBalanceReportPreview = ({ params }) => {
  const [isLoading, setIsLoading] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const locationState = useRef(location.state ?? {});
  const allFilters = locationState.current?.allFilters;
  const stepCounter = locationState.current?.stepCounter ?? 0;
  const goBackRoute = locationState.current?.goBackRoute ?? [];
  const comeBackIdentity =
    allFilters?.trialBalanceReportPageFilter?.rowIdentity;

  // const reportRef = useRef();

  // const queryParams = {};
  // for (const [key, value] of searchParams.entries()) {
  //   queryParams[key] = value;
  // }

  const queryParams = params || {};
  const { reportType = '', accType = '' } = params || {};

  const { data, isLoading: trialBalanceDataLoading } = useGET(
    reportType === 'details' ? API.GetTrialBalanceDetails : API.GetTrialBalance,
    queryParams,
    Boolean(Object.values(queryParams).length)
  );

  const dataArr = data?.data?.trialBalanceDetailsTree || [];
  const totalCr = data?.data?.gtDrAmount || null;
  const totalDr = data?.data?.gtCrAmount || null;

  console.log(totalCr);
  console.log(totalDr);

  // const dataArr = data?.data?.chartofAccountTree || [];
  // const totalCr = data?.data?.crAmount || null;
  // const totalDr = data?.data?.drAmount || null;

  const detailDataArr = data?.data?.trialBalanceDetailsTree || [];
  const gtDrAmount = data?.data?.gtDrAmount || null;
  const gtCrAmount = data?.data?.gtCrAmount || null;

  // const gtClosingBalance = data?.data?.gtClosingBalance || null;
  // const gtOpeningBalance = data?.data?.gtOpeningBalance || null;

  const titleText = 'Trial Balance Report';
  const detailsTitleText = 'Trial Balance Detail Report';
  const subTitleDateRange = `${dateFormatter(queryParams?.fromDate) || ''} To ${dateFormatter(queryParams?.toDate) || ''}`;

  const handleExportExcel = () => {
    const topHeaders = [
      [
        {
          title: reportType === 'details' ? detailsTitleText : titleText,
          colspan: reportType === 'details' ? 9 : 7,
          align: 'center',
          fontSize: 12,
          bold: true
        }
      ],
      [
        {
          title: subTitleDateRange,
          colspan: reportType === 'details' ? 9 : 7,
          align: 'center',
          fontSize: 10
        }
      ],
      []
    ];

    const detailsDecoration = [
      {
        key: 'accountNo',
        label: 'Account No',
        bold: (row) => row.isParent?.toUpperCase() === 'P',
        fontSize: (row) => (row.isParent?.toUpperCase() === 'P' ? 10 : 9),
        bgColor: (row) => (row.level === 0 ? 'E1E1E3' : ''),
        width: 15
      },
      {
        key: 'accountName',
        label: 'Account Name',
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
        key: 'openingBalance',
        label: 'Opening Balance',
        render: (row) => Math.abs(row?.openingBalance || 0),
        format: '#,##0.00',
        bold: (row) => row.isParent?.toUpperCase() === 'P',
        fontSize: (row) => (row.isParent?.toUpperCase() === 'P' ? 10 : 9),
        bgColor: (row) => (row.level === 0 ? 'E1E1E3' : ''),
        width: 30
      },
      {
        key: 'openingType',
        label: ' ',
        render: (row) => {
          const { transactionType } = formatTransaction(
            row?.accTypeId,
            row?.openingBalance || 0
          );
          return transactionType;
        },
        bold: (row) => row.isParent?.toUpperCase() === 'P',
        fontSize: (row) => (row.isParent?.toUpperCase() === 'P' ? 10 : 9),
        bgColor: (row) => (row.level === 0 ? 'E1E1E3' : '')
      },
      {
        key: 'totalDrAmount',
        label: accType === 'c' ? 'Total Dr.' : 'Dr. Amount',
        render: (row) => Math.abs(row?.totalDrAmount || 0),
        format: '#,##0.00',
        bold: (row) => row.isParent?.toUpperCase() === 'P',
        fontSize: (row) => (row.isParent?.toUpperCase() === 'P' ? 10 : 9),
        bgColor: (row) => (row.level === 0 ? 'E1E1E3' : ''),
        width: 30
      },
      {
        key: 'totalCrAmount',
        label: accType === 'c' ? 'Total Cr.' : 'Cr. Amount',
        render: (row) => Math.abs(row?.totalCrAmount || 0),
        format: '#,##0.00',
        bold: (row) => row.isParent?.toUpperCase() === 'P',
        fontSize: (row) => (row.isParent?.toUpperCase() === 'P' ? 10 : 9),
        bgColor: (row) => (row.level === 0 ? 'E1E1E3' : ''),
        width: 30
      },
      {
        key: 'closingBalance',
        label: 'Closing Balance',
        render: (row) => Math.abs(row?.closingBalance || 0),
        format: '#,##0.00',
        bold: (row) => row.isParent?.toUpperCase() === 'P',
        fontSize: (row) => (row.isParent?.toUpperCase() === 'P' ? 10 : 9),
        bgColor: (row) => (row.level === 0 ? 'E1E1E3' : ''),
        width: 30
      },
      {
        key: 'closingType',
        label: ' ',
        render: (row) => {
          const { transactionType } = formatTransaction(
            row?.accTypeId,
            row?.closingBalance || 0
          );
          return transactionType;
        },
        bold: (row) => row.isParent?.toUpperCase() === 'P',
        fontSize: (row) => (row.isParent?.toUpperCase() === 'P' ? 10 : 9),
        bgColor: (row) => (row.level === 0 ? 'E1E1E3' : '')
      }
    ];

    const detailsGrantTotalRow = [
      {
        accountName: 'Grand Total: ',
        totalDrAmount: Math.abs(gtDrAmount || 0),
        totalCrAmount: Math.abs(gtCrAmount || 0)
      }
    ];

    const decoration = [
      {
        key: 'accountNo',
        label: 'Account No',
        bold: (row) => row.isParent?.toUpperCase() === 'P',
        fontSize: (row) => (row.isParent?.toUpperCase() === 'P' ? 10 : 9),
        bgColor: (row) => (row.level === 0 ? 'E1E1E3' : ''),
        width: 15
      },
      {
        key: 'accountName',
        label: 'Account Name',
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
        key: 'drBalance',
        label: accType === 'c' ? 'Total Dr.' : 'Dr. Amount',
        render: (row) => Math.abs(row?.drBalance || 0),
        format: '#,##0.00',
        bold: (row) => row.isParent?.toUpperCase() === 'P',
        fontSize: (row) => (row.isParent?.toUpperCase() === 'P' ? 10 : 9),
        bgColor: (row) => (row.level === 0 ? 'E1E1E3' : ''),
        width: 30
      },
      {
        key: 'crBalance',
        label: accType === 'c' ? 'Total Cr.' : 'Cr. Amount',
        render: (row) => Math.abs(row?.crBalance || 0),
        format: '#,##0.00',
        bold: (row) => row.isParent?.toUpperCase() === 'P',
        fontSize: (row) => (row.isParent?.toUpperCase() === 'P' ? 10 : 9),
        bgColor: (row) => (row.level === 0 ? 'E1E1E3' : ''),
        width: 30
      }
    ];

    const grandTotalRow = [
      {
        accountName: 'Grand Total: ',
        drBalance: Math.abs(totalDr || 0),
        crBalance: Math.abs(totalCr || 0)
      }
    ];

    if (reportType === 'details')
      exportStyledXL({
        topHeaders: topHeaders,
        treeData: detailDataArr,
        filename: getFormattedFileName(detailsTitleText),
        decorationStyle: detailsDecoration,
        showSequence: accType !== 'c',
        extraRow: detailsGrantTotalRow,
        setIsLoading
      });
    else
      exportStyledXL({
        topHeaders: topHeaders,
        treeData: dataArr,
        filename: getFormattedFileName(titleText),
        decorationStyle: decoration,
        showSequence: accType !== 'c',
        extraRow: grandTotalRow,
        setIsLoading
      });
  };

  const tableColumns = [
    {
      text: 'Account Information',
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
    }
  ];

  const detailTableColumns = [
    {
      text: 'Particulars',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#144BAB',
      border: [false, false, false, false]
    },
    {
      text: 'Opening Balance',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#144BAB',
      border: [false, false, false, false]
    },
    {
      text: 'Total Dr.',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#144BAB',
      border: [false, false, false, false]
    },
    {
      text: 'Total Cr.',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#144BAB',
      border: [false, false, false, false]
    },
    {
      text: 'Closing Balance',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#144BAB',
      border: [false, false, false, false]
    }
  ];

  const pdfTableDataRows = (items = [], level) => {
    if (!Array.isArray(items)) {
      console.error('Expected an array for items');
      return [];
    }
    const dataRow = items?.map(
      ({ accountName, drBalance, crBalance, isParent, subTrees }) => {
        const currentRow = [
          {
            text: accountName ? `${accountName}` : '',
            bold: isParent.toUpperCase() === 'P' ? true : false,
            alignment: '',
            fillColor: level === 0 ? '#e1e1e3' : '',
            margin: [level * 7 + (level === 0 ? 0 : level * 5), 0, 0, 0]
          },
          {
            text: amountFormatter(Math.abs(drBalance)) || 0,
            bold: isParent.toUpperCase() === 'P' ? true : false,
            alignment: 'right',
            fillColor: level === 0 ? '#e1e1e3' : ''
          },
          {
            text: amountFormatter(Math.abs(crBalance)) || 0,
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

  const pdfTableDetailDataRows = (items = [], level) => {
    if (!Array.isArray(items)) {
      console.error('Expected an array for items');
      return [];
    }

    const dataRow = items?.map(
      ({
        accountName,
        totalDrAmount,
        totalCrAmount,
        closingBalance,
        openingBalance,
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
            text: formatOpeningClosingBalance(accTypeId, openingBalance),
            bold: isParent.toUpperCase() === 'P' ? true : false,
            alignment: 'right',
            fillColor: level === 0 ? '#e1e1e3' : ''
          },
          {
            text: amountFormatter(Math.abs(totalDrAmount)),
            bold: isParent.toUpperCase() === 'P' ? true : false,
            alignment: 'right',
            fillColor: level === 0 ? '#e1e1e3' : ''
          },
          {
            text: amountFormatter(Math.abs(totalCrAmount)),
            bold: isParent.toUpperCase() === 'P' ? true : false,
            alignment: 'right',
            fillColor: level === 0 ? '#e1e1e3' : ''
          },
          {
            text: formatOpeningClosingBalance(accTypeId, closingBalance),
            bold: isParent.toUpperCase() === 'P' ? true : false,
            alignment: 'right',
            fillColor: level === 0 ? '#e1e1e3' : ''
          }
        ];

        // Recursive call if subTrees are present
        const subRows =
          subTrees?.length > 0
            ? pdfTableDetailDataRows(subTrees, level + 1)
            : [];

        // Combine the current row with the results of the recursive call
        return [currentRow, ...subRows];
      }
    );

    // Flatten the array of arrays
    return dataRow.flat();
  };

  const formatOpeningClosingBalance = (type, amt) => {
    const { amount, transactionType } = formatTransaction(type, amt);
    return `${amount} ${transactionType}`;
  };

  const tableBody = [
    tableColumns,
    ...pdfTableDataRows(dataArr, 0),
    [
      { text: `Grand Total: `, alignment: 'right', bold: true },
      {
        text: `${amountFormatter(Math.abs(totalDr)) || ''}`,
        alignment: 'right',
        bold: true
      },
      {
        text: `${amountFormatter(Math.abs(totalCr)) || ''}`,
        alignment: 'right',
        bold: true
      }
    ]
  ];

  const detailTableBody = [
    detailTableColumns,
    ...pdfTableDetailDataRows(detailDataArr, 0),
    [
      { text: `Grand Total: `, alignment: 'right', bold: true },
      {
        text: ``,
        // text: `${amountFormatter(Math.abs(gtOpeningBalance)) || ''}`,
        alignment: 'right',
        bold: true
      },
      {
        text: `${amountFormatter(Math.abs(gtDrAmount)) || ''}`,
        alignment: 'right',
        bold: true
      },
      {
        text: `${amountFormatter(Math.abs(gtCrAmount)) || ''}`,
        alignment: 'right',
        bold: true
      },
      {
        text: ``,
        // text: `${amountFormatter(Math.abs(gtClosingBalance)) || ''}`,
        alignment: 'right',
        bold: true
      }
    ]
  ];

  const docDef = createDocDef(
    {
      pageOrientation: reportType === 'details' ? 'landscape' : 'portrait',
      content: [
        {
          fontSize: 8,
          table: {
            widths: ['*', 85, 85],
            body: [
              [
                {
                  text: reportType === 'details' ? detailsTitleText : titleText,
                  colSpan: 3,
                  alignment: 'center',
                  style: 'header'
                },
                {},
                {}
              ],
              [
                {
                  text: subTitleDateRange,
                  colSpan: 3,
                  alignment: 'center'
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
            widths:
              reportType === 'details' ? ['*', 85, 85, 85, 85] : ['*', 85, 85],
            body: reportType === 'details' ? detailTableBody : tableBody
          },
          layout: {
            hLineColor: 'gray',
            vLineColor: 'gray'
          }
        }
      ]
    },
    reportType === 'details' ? detailsTitleText : titleText
  );

  const printPDFprint = (content) => {
    // pdfMake.createPdf(content).download(`${fileName + Date.now()}.pdf`);

    pdfMake.createPdf(content, undefined, undefined, vfs_fonts).print();
    // .download(`${fileName + Date.now()}.pdf`);
  };

  const printPDF = (content, fileName) => {
    // pdfMake.createPdf(content).download(`${fileName + Date.now()}.pdf`);

    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(fileName)}.pdf`);
  };

  const expandableColumn = [
    {
      header: 'SL',
      accessorKey: 'sl',
      size: 20,
      enableSorting: false,
      enableGlobalFilter: false,
      enableColumnFilter: false
    }
  ];

  const generalColumns = [
    {
      header: 'Account Information',
      accessorKey: 'accountName',
      cell: ({ getValue, row }) => {
        const { isParent } = row.original;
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
      accessorKey: 'drBalance',
      header: 'Dr. Amount',
      cell: (info) => {
        const { isParent } = info.row.original;
        return (
          <span
            style={
              isParent?.toLowerCase() === 'p' ? { fontWeight: '600' } : {}
            }>
            {amountFormatter(Math.abs(info.getValue()))}
          </span>
        );
      },
      meta: {
        align: 'right'
      }
    },
    {
      accessorKey: 'crBalance',
      header: 'Cr. Amount',
      cell: (info) => {
        const { isParent } = info.row.original;
        return (
          <span
            style={
              isParent?.toLowerCase() === 'p' ? { fontWeight: '600' } : {}
            }>
            {amountFormatter(Math.abs(info.getValue()))}
          </span>
        );
      },
      meta: {
        align: 'right'
      }
    }
  ];

  const detailsGeneralColumns = [
    {
      header: 'Particulars',
      accessorKey: 'accountName',
      cell: ({ getValue, row }) => {
        const { isParent } = row.original;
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
      accessorKey: 'openingBalance',
      header: 'Opening Balance',
      cell: (info) => {
        const { accTypeId, openingBalance, isParent } = info.row.original;
        return (
          <span
            style={
              isParent?.toLowerCase() === 'p' ? { fontWeight: '600' } : {}
            }>
            {formatOpeningClosingBalance(accTypeId, openingBalance)}
          </span>
        );
      },
      meta: {
        align: 'right'
      }
    },
    {
      accessorKey: 'totalDrAmount',
      header: 'Total Dr.',
      cell: (info) => {
        const { isParent } = info.row.original;
        return (
          <span
            style={
              isParent?.toLowerCase() === 'p' ? { fontWeight: '600' } : {}
            }>
            {amountFormatter(Math.abs(info.getValue()))}
          </span>
        );
      },
      meta: {
        align: 'right'
      }
    },
    {
      accessorKey: 'totalCrAmount',
      header: 'Total Cr.',
      cell: (info) => {
        const { isParent } = info.row.original;
        return (
          <span
            style={
              isParent?.toLowerCase() === 'p' ? { fontWeight: '600' } : {}
            }>
            {amountFormatter(Math.abs(info.getValue()))}
          </span>
        );
      },
      meta: {
        align: 'right'
      }
    },
    {
      accessorKey: 'closingBalance',
      header: () => 'Closing Balance',
      cell: (info) => {
        const { accTypeId, closingBalance, isParent } = info.row.original;
        return (
          <span
            style={
              isParent?.toLowerCase() === 'p' ? { fontWeight: '600' } : {}
            }>
            {formatOpeningClosingBalance(accTypeId, closingBalance)}
          </span>
        );
      },
      meta: {
        align: 'right'
      }
    }
  ];

  const columns = useMemo(() => {
    if (accType === 'c') {
      return generalColumns;
    } else return [...expandableColumn, ...generalColumns];
  }, [accType]);

  const detailColumns = useMemo(() => {
    if (accType === 'c') {
      return detailsGeneralColumns;
    } else return [...expandableColumn, ...detailsGeneralColumns];
  }, [accType]);

  const tableData = useMemo(() => dataArr, [dataArr]);
  const detailTableData = useMemo(() => detailDataArr, [detailDataArr]);

  // const conditionalProps =
  //   reportType === 'details'
  //     ? {
  //         colSpan: 6,
  //         summaryText: 'Grand Total',
  //         columns: detailColumns,
  //         data: detailTableData,
  //         gtClosingBalance: '',
  //         gtOpeningBalance: '',
  //         // gtClosingBalance: amountFormatter(Math.abs(gtClosingBalance)),
  //         // gtOpeningBalance: amountFormatter(Math.abs(gtOpeningBalance)),
  //         gtCrAmount: amountFormatter(Math.abs(gtCrAmount)),
  //         gtDrAmount: amountFormatter(Math.abs(gtDrAmount)),
  //         summaryTextColSpan: accType === 'c' ? 1 : 2
  //       }
  //     : {
  //         totalCr: amountFormatter(totalCr),
  //         totalDr: amountFormatter(totalDr),
  //         summaryText: 'Grand Total',
  //         columns,
  //         data: tableData,
  //         summaryTextColSpan: accType === 'c' ? 1 : 2
  //       };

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

  const summaryQueryParamGenerator = async (item) => {
    const reconGLtypeID = parseInt(item?.reconGLType);
    const response = await accountingAxiosInstance.get(
      `${pathMap.get(reconGLtypeID)?.dropDownListEndPoint}?reconGlId=${item?.accountId}`
    );
    const allAccIds = response?.data?.data?.map((item) => item.id) || [];

    const reconGlWiseReportFilter = {
      accountIds: allAccIds,
      reconGlId: item?.accountId,
      reconGLFor: reconGLtypeID,
      fromDate: formatDate(queryParams?.fromDate),
      toDate: formatDate(queryParams?.toDate),
      pageNumber: 1,
      pageSize: 20,
      isIgnoreZero: true,
      statementType: item?.statementType,
      coaName: item?.accountName,
      coaNumber: item?.accountNo
    };

    return { reconGlWiseReportFilter, reconGLtypeID };
  };

  const handleSummaryNavigation = async (item) => {
    const { reconGlWiseReportFilter, reconGLtypeID } =
      await summaryQueryParamGenerator(item);

    navigate(pathMap.get(reconGLtypeID)?.routePath, {
      state: {
        allFilters: {
          ...allFilters,
          indicatorWiseReportFilter: reconGlWiseReportFilter,
          trialBalanceReportPageFilter: {
            ...queryParams,
            rowIdentity: item?.accountId
          }
        },
        stepCounter: stepCounter + 1,
        goBackRoute: [...goBackRoute, location.pathname]
      }
    });
  };

  const handleRightClick = async (item) => {
    const { reconGlWiseReportFilter: formData, reconGLtypeID } =
      await summaryQueryParamGenerator(item);
    const encoded = encodeURIComponent(JSON.stringify(formData));
    const targetURL = pathMap.get(reconGLtypeID)?.routePath;
    window.open(`${targetURL}?data=${encoded}`, '_blank');
  };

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
                fromDate: queryParams?.fromDate,
                toDate: queryParams?.toDate,
                // profitCenterId: queryParams?.profitCenterId,
                // financialCenterId: queryParams?.financialCenterId,
                // businessCenterId: queryParams?.businessCenterId,
                departmentSetupId: queryParams?.departmentSetupId,
                currencyCode: queryParams?.currencyCode,
                branchIds: queryParams?.branchIds
              },
              trialBalanceReportPageFilter: {
                ...queryParams,
                rowIdentity: item?.accountId
              }
            },
            stepCounter: stepCounter + 1,
            goBackRoute: [...goBackRoute, location.pathname]
          }
        });
      },
      isShow: (row) => row?.original?.isParent?.toLowerCase() === 'c',
      bgColor: 'btn-success',
      tooltip: 'GL Sum'
    },
    {
      icon: <FaRegListAlt color="white" size={14} />,
      handler: handleSummaryNavigation,
      canRightClick: true,
      rightClickHandler: handleRightClick,
      bgColor: 'btn-success',
      tooltip: 'Summary',
      isShow: (row) => {
        const allowedTypes = [1, 2, 3];
        const canShow =
          row?.original?.isReconGL &&
          allowedTypes?.includes(parseInt(row?.original?.reconGLType));
        return canShow;
      }

      // (row?.original?.isReconGL && row?.original?.reconGLType === 1) ||
      // (row?.original?.isReconGL && row?.original?.reconGLType === 2)
    }
  ];

  return (
    <div>
      {Object.values(queryParams).length > 0 ? (
        <div className="rounded">
          <div className="d-flex justify-content-end gap-2 mb-3">
            <CommonTooltip text={'Print'}>
              <button
                onClick={() =>
                  // exportPdfAndSaveAsync(reportRef, 'Trial Balance Preview')
                  printPDFprint(docDef)
                }
                className={`btn btn-success shadow sharp me-1`}
                disabled={isLoading || trialBalanceDataLoading}>
                <BsPrinter className="fs-3" />
              </button>
            </CommonTooltip>

            <CommonTooltip text={'PDF'}>
              <button
                onClick={() =>
                  // exportPdfAndSaveAsync(reportRef, 'Trial Balance Preview')
                  printPDF(
                    docDef,
                    reportType === 'details' ? detailsTitleText : titleText
                  )
                }
                className={`btn btn-success shadow sharp me-1`}
                disabled={isLoading || trialBalanceDataLoading}>
                <BsFiletypePdf className="fs-3" />
              </button>
            </CommonTooltip>

            <CommonTooltip text={'Excel'}>
              <button
                onClick={handleExportExcel}
                className={`btn btn-info shadow sharp me-1`}
                disabled={isLoading || trialBalanceDataLoading}>
                <SiMicrosoftexcel className="fs-3" />
              </button>
            </CommonTooltip>
          </div>

          <div className="bg-white rounded px-3 py-4">
            <Table className="table-hover table-responsive">
              <thead className="thead-primary">
                <tr className="fs-4 fw-bold text-center">
                  <td className="text-center">
                    Trial Balance{reportType === 'details' ? ' Details' : ''}{' '}
                    Report
                  </td>
                </tr>
                <tr className="fs-4 fw-bold text-center">
                  <td className="text-center">
                    {dateFormatter(queryParams?.fromDate)}
                    &emsp; To &emsp;
                    {dateFormatter(queryParams?.toDate)}
                  </td>
                </tr>
              </thead>
            </Table>

            {/* <ReportCustomTreeTable
              isLoading={trialBalanceDataLoading}
              {...conditionalProps}
              isTree={accType === 'c' ? false : true}
              actionIcons={actionIcons}
              checkPermission={true}
            /> */}

            <DataTable
              isLoading={trialBalanceDataLoading}
              showColFilter={false}
              columns={detailColumns}
              // columns={reportType === 'details' ? detailColumns : columns}
              data={reportType === 'details' ? detailTableData : tableData}
              footerRows={
                reportType === 'details'
                  ? [
                      {
                        accountName: 'Grand Total: ',
                        openingBalance: '',
                        totalDrAmount: amountFormatter(Math.abs(gtDrAmount)),
                        totalCrAmount: amountFormatter(Math.abs(gtCrAmount)),
                        closingBalance: ''
                      }
                    ]
                  : [
                      {
                        accountName: 'Grand Total: ',
                        openingBalance: '',
                        totalDrAmount: amountFormatter(Math.abs(gtDrAmount)),
                        totalCrAmount: amountFormatter(Math.abs(gtCrAmount)),
                        closingBalance: ''
                      }
                    ]

                // [
                //     {
                //       accountName: 'Grand Total: ',
                //       drBalance: amountFormatter(Math.abs(totalDr)),
                //       crBalance: amountFormatter(Math.abs(totalCr))
                //     }
                //   ]
              }
              isTree={accType === 'c' ? false : true}
              childKey="subTrees"
              actionIcons={actionIcons}
              isHeaderSticky={true}
              isFooterSticky={true}
              isExpanded
              canPaginate={false}
              {...(comeBackIdentity
                ? {
                    highlightValue: comeBackIdentity,
                    highlightKey: 'accountId'
                  }
                : null)}
            />
          </div>
        </div>
      ) : (
        <div className="alert alert-info" role="alert">
          <p className="m-0 text-success text-center fs-5">
            Please filter to view <strong>trial balance</strong> data
          </p>
        </div>
      )}
    </div>
  );
};

export default TrialBalanceReportPreview;
