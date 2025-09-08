import React, { useEffect, useRef, useState , useMemo} from 'react';
import General from '../Details/General';
import { API } from '../../../api/endpoints';
import usePost from '../../../hooks/use-post.hook';
import { getFormattedFileName, isEmptyObject } from '../../../utils/commonFunc';
import { dateFormatter } from '../../../utilities/acc_dateFormatter';
import amountFormatter from '../../../utils/other-text';
import formatTransaction from '../transactionHelper';
import { exportToExcel } from '../../../utils/exportToExcel';
import { FaEye } from 'react-icons/fa';
import CommonTooltip from '../../../components/common/CommonTooltip';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';

import pdfMake from 'pdfmake/build/pdfmake.js';
import { vfs_fonts } from '../../../utilities/vfs_fonts';
import { createDocDef } from '../../../utilities/pdfBaseConfiguration';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import { Table } from 'react-bootstrap';
// import CommonTable from '../../../components/common/CommonTable';
import { postingKeyTypes } from '../../../utils/constants';
import DataTable from '../../../components/common/DataTable/DataTable';
import { CustomOverlay } from '../../../components/common/DataTable/TableHelpers';

const LedgerReportGeneralPreview = ({ params = {} }) => {
  const {
    report: { LEDGER_TXT }
  } = BREADCRUMB_TEXT;

  const [isLoading, setIsLoading] = useState(false);
  const [documentId, setDocumentId] = useState('');

  const [totalCr, setTotalCr] = useState(0);
  const [totalDr, setTotalDr] = useState(0);
  const [dataArr, setDataArr] = useState([]);
  const [apiData, setApiData] = useState({});

  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);

  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const reportRef = useRef();

  const queryParams = params;
  const selectedAccountType = parseInt(queryParams?.filteringAccountType) || 0;

  const onSuccess = (message, data) => {
    const apiData =
      data?.details.length > 0
        ? data?.details.map(({ accName, accountNo, ...rest }) => {
            const displayValue = accountNo
              ? `${accName} (${accountNo})`
              : accName;
            return {
              ...rest,
              accName: displayValue
            };
          })
        : [];

    const { totalDr, totalCr } = calculateTotals(apiData);
    setDataArr(apiData);
    setApiData(data);
    // console.log("apiData",apiData);
    setTotalCr(totalCr);
    setTotalDr(totalDr);
  };

  const footerRows = useMemo(() => {
    if (!apiData) return [];

    const pageTotal = apiData.pageWiseTotalBalance || {};
    const grandTotal = apiData.grandTotalBalance || {};

    const formatDrCr = (dr, cr) => {
      const balance = parseFloat(dr || 0) - parseFloat(cr || 0);
      if (balance > 0) return `${balance.toFixed(2)} Dr.`;
      if (balance < 0) return `${Math.abs(balance).toFixed(2)} Cr.`;
      return '0.00';
    };

    return [
      {
        referenceCode: 'Page SubTotal:',
        drAmount: pageTotal?.drAmount || '0.00',
        crAmount: pageTotal?.crAmount || '0.00',
        runningBalance: pageTotal?.currentAmount || '0.00',
        currentBal: formatDrCr(pageTotal?.drAmount, pageTotal?.crAmount),
        alignment: 'right'
      },
      {
        referenceCode: 'Grand Total:',
        drAmount: grandTotal?.drAmount || '0.00',
        crAmount: grandTotal?.crAmount || '0.00',
        runningBalance: grandTotal?.currentAmount || '0.00',
        currentBal: formatDrCr(grandTotal?.drAmount, grandTotal?.crAmount),
        alignment: 'right'
      }
    ];
  }, [apiData]);

  const mapFormToModel = (formData, reqModelTemplate) => {
    const result = {};

    for (const key in reqModelTemplate) {
      const val = formData[key];

      if (val === null || val === undefined || val === '') {
        result[key] = reqModelTemplate[key]; // use default
        continue;
      }
      if (Array.isArray(val)) {
        result[key] = val;
      } else if (!isNaN(val)) {
        result[key] = parseInt(val, 10);
      } else {
        result[key] = val;
      }
    }

    return result;
  };

  const selectedAccountMapping = new Map([
    [
      postingKeyTypes?.Bank,
      {
        url: API.GetBankLedgerReport,
        reqModel: {
          pageNumber: 1,
          pageSize: 20,
          bankAccountId: null,
          documentTypeIds: [],
          reconGlIds: [],
          fromDate: '',
          toDate: ''
        },
        accountNameKey: 'accName',
        accountNumberKey: 'accNumber'
      }
    ],
    [
      postingKeyTypes?.Customer,
      {
        url: API.GetCustomerLedgerReport,
        reqModel: {
          pageNumber: 1,
          pageSize: 20,
          customerId: null,
          documentTypeIds: [],
          referenceCode: null,
          reconGlIds: [],
          fromDate: '',
          toDate: ''
        },
        accountNameKey: 'customerName',
        accountNumberKey: 'accountNumber'
      }
    ],
    [
      postingKeyTypes?.GL,
      {
        url: API.GetLedgerReports,
        reqModel: {
          pageNumber: 1,
          pageSize: 20,
          fromDate: '',
          toDate: '',
          chartOfAccountId: null,
          referenceCode: null,
          documentTypeIds: [],
          oppositeAccountId: null,
          accountType: null
        },
        accountNameKey: 'chartOfAccountName',
        accountNumberKey: 'chartOfAccountNumber'
      }
    ],
    [
      postingKeyTypes?.Vendor,
      {
        url: API.GetSupplierLedgerReport,
        reqModel: {
          pageNumber: 1,
          pageSize: 20,
          supplierId: null,
          documentTypeIds: [],
          referenceCode: null,
          reconGlIds: [],
          fromDate: '',
          toDate: ''
        },
        accountNameKey: 'supplierName',
        accountNumberKey: 'accountNumber'
      }
    ]
  ]);

  const { mutate: filterPageWith, isLoading: ledgerDataLoading } = usePost(
    selectedAccountMapping.get(selectedAccountType)?.url,
    onSuccess
  );

  useEffect(() => {
    if (!isEmptyObject(queryParams)) {
      const formData = {
        ...queryParams,
        documentTypeIds: queryParams?.documentTypeIds?.map(
          (item) => item?.value
        ),
        reconGlIds: queryParams?.reconGlIds?.map((item) => item?.value),
        pageNumber,
        pageSize
      };

      const modelMappedData = mapFormToModel(
        formData,
        selectedAccountMapping.get(selectedAccountType)?.reqModel
      );

      filterPageWith({
        ...modelMappedData,
        referenceCode: modelMappedData?.referenceCode?.toString()
      });
    }
  }, [queryParams, pageNumber, pageSize]);

  const calculateTotals = (data) => {
    let totalDr = 0;
    let totalCr = 0;

    data?.forEach((transaction) => {
      const amt = Number(transaction.transactionAmount) ?? 0;
      if (amt > 0) {
        totalDr += amt;
      } else if (amt < 0) {
        totalCr += amt * -1;
      }
    });

    return {
      totalDr,
      totalCr: -totalCr
    };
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
    {
      header: 'Document Date',
      accessorKey: 'transactionDate',
      size: 100,
      cell: ({ getValue }) => `${dateFormatter(getValue()) || ''}`,
      filterFn: 'dateFilter',
      enableSorting: false
    },
    {
      header: 'Document No.',
      id: 'docNum',
      accessorKey:
        selectedAccountType === postingKeyTypes.GL
          ? 'transNo'
          : 'documentNumber',
      enableSorting: false,
      filterFn: 'customFilter'
    },
    {
      header: 'Recon GL',
      accessorKey: 'reconGlName',
      enableSorting: false,
      filterFn: 'customFilter'
    },
    {
      header: 'Particular',
      accessorKey: 'accName',
      enableSorting: false,
      size: 300,
      // cell: ({ getValue, row }) => {
      //   const displayValue = getValue() ?? '';
      //   const accountNo = row?.original?.accountNo
      //     ? `(${row?.original?.accountNo})`
      //     : '';
      //   return `${displayValue} ${accountNo}`;
      // }
      filterFn: 'customFilter'
    },
    {
      header: 'Document Type',
      accessorKey: 'docTypeName',
      enableSorting: false,
      filterFn: 'customFilter'
    },
    {
      header: 'Reference Number',
      accessorKey: 'referenceCode',
      enableSorting: false,
      filterFn: 'customFilter'
    },
    {
      header: 'Dr. Amount',
      id: 'drAmount',
      enableSorting: false,
      accessorKey: 'drAmount',
      meta: {
        align: 'right'
      },
      filterFn: 'customFilter'
    },
    {
      header: 'Cr. Amount',
      id: 'crAmount',
      enableSorting: false,
      accessorKey: 'crAmount',
      meta: {
        align: 'right'
      },
      filterFn: 'customFilter'
    },
    {
      header: 'Current Balance',
      id: 'currentBal',
      enableSorting: false,
      accessorFn: (row) => {
        // Convert to number first
        const dr = parseFloat(row.drAmount) || 0;
        const cr = parseFloat(row.crAmount) || 0;
        return dr - cr;
      },
      cell: ({ getValue, row }) => {
        // Optional: format with comma / currency
        const value = getValue();
        const { amount, transactionType } = formatTransaction(
          row?.original?.['accTypeId'],
          value
        );
        return `${amount} ${transactionType}`;
      },
      meta: {
        align: 'right'
      },
      filterFn: 'customFilter'
    },
    {
      header: 'Cumulative Balance',
      accessorKey: 'runningBalance',
      enableSorting: false,
      cell: ({ getValue, row }) => {
        const { amount, transactionType } = formatTransaction(
          row?.original?.['accTypeId'],
          getValue()
        );
        return `${amount} ${transactionType}`;
      },
      meta: {
        align: 'right'
      },
      filterFn: 'customFilter'
    },
    {
      header: 'Curr',
      accessorKey: 'currency',
      size: 40,
      enableSorting: false,
      filterFn: 'customFilter',
      enableColumnFilter: false
    },
    {
      header: 'Narration',
      accessorKey: 'narration',
      enableSorting: false,
      filterFn: 'customFilter',
      cell: ({ getValue }) => (
        <>
          <CustomOverlay body={getValue()} />
        </>
      )
    }
  ];

  const handleExportExcel = () => {
    const transformProperties = (obj) => {
      const dr = Number(obj.drAmount) || 0;
      const cr = Number(obj.crAmount) || 0;
      const currentBalanceValue = dr - cr;
  
      const { amount: currentAmt, transactionType: currentType } = formatTransaction(obj.accTypeId, currentBalanceValue);
      const { amount: runAmt, transactionType: runType } = formatTransaction(obj.accTypeId, obj.runningBalance);

      return {
        'Document Date': obj.transactionDate ? dateFormatter(obj.transactionDate) : '',
        'Document No':
          (selectedAccountType === postingKeyTypes.GL
            ? obj.transNo
            : obj.documentNumber) || '',
        SPGL: obj.spgl || '',
        Particular: obj.accName
          ? `${obj.accName} ${obj.accountNo ? `(${obj.accountNo})` : ''}`
          : '',
        'Document Type': obj.docTypeName || '',
        'Reference Number': obj.referenceCode || '',
        'Dr. Amount': dr ? amountFormatter(dr) : '0.00',
        'Cr. Amount': cr ? amountFormatter(cr) : '0.00',
        'Current Balance': `${currentAmt} ${currentType}`,
        'Cumulative Balance': `${runAmt} ${runType}`,
        Curr: obj.currency || '',
        Narration: obj.narration || ''
      };
    };

    // Transform main data
    const excelData = dataArr.map(transformProperties);

    // Transform subtotal and grandtotal
    const subTotalRow = {
      'Document Date': '',
      'Document No': '',
      SPGL: '',
      Particular: '',
      'Document Type': footerRows[0].referenceCode,
      'Reference Number': '',
      'Dr. Amount': amountFormatter(footerRows[0].drAmount),
      'Cr. Amount': amountFormatter(footerRows[0].crAmount),
      'Current Balance': footerRows[0].currentBal,
      'Cumulative Balance': '',
      Curr: '',
      Narration: ''
    };

    const grandTotalRow = {
      'Document Date': '',
      'Document No': '',
      SPGL: '',
      Particular: '',
      'Document Type': footerRows[1].referenceCode,
      'Reference Number': '',
      'Dr. Amount': amountFormatter(footerRows[1].drAmount),
      'Cr. Amount': amountFormatter(footerRows[1].crAmount),
      'Current Balance': footerRows[1].currentBal,
      'Cumulative Balance': '',
      Curr: '',
      Narration: ''
    };

    // Combine all rows
    const finalExcelData = [...excelData, subTotalRow, grandTotalRow];

    exportToExcel(
      finalExcelData,
      LEDGER_TXT,
      setIsLoading,
      (row) => row, // data is already transformed
      true
    );
  };

  const tableColumns = [
    {
      text: 'Document Date',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Document No',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'SPGL',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Particular',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Document Type',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },

    {
      text: 'Reference Number',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Dr Amount',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Cr Amount',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Current Balance',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Cumulative Balance',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Curr',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Narration',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    }
  ];

  const tableRows = dataArr?.map(
    ({
      transactionDate,
      documentNumber = '',
      referenceCode = '',
      spgl,
      docTypeName,
      transactionAmount,
      runningBalance,
      accTypeId,
      currency,
      narration,
      transNo = '',
      accName = '',
      accountNo = ''
    }) => {
      const { transactionType, amount } = formatTransaction(accTypeId, transactionAmount);
      const { transactionType: runBalTransactionType, amount: runBalAmount } =
        formatTransaction(accTypeId, runningBalance);
      return {
        transactionDate: dateFormatter(transactionDate) || '',
        documentNumber:
          (selectedAccountType === postingKeyTypes.GL
            ? transNo
            : documentNumber) || '',
        docTypeName: docTypeName || '',
        particular: accName
          ? `${accName} ${accountNo ? '(' + accountNo + ')' : ''}`
          : '',
        referenceCode: referenceCode || '',
        spgl: spgl || '',
        drAmount: transactionAmount > 0 ? amountFormatter(transactionAmount) : 0,
        crAmount: transactionAmount < 0 ? amountFormatter(Math.abs(transactionAmount)) : 0,
        curBalance: amount ? `${amount} ${transactionType}` : '',
        runningBalance: amount
          ? `${runBalAmount} ${runBalTransactionType}`
          : '',
        currency: currency || '',
        narration: narration || ''
      };
    }
  );

  const generatePDFTableBody = (dataArr, totalDr, totalCr) => {
    // Table header columns
    const tableColumns = [
      { text: 'Document Date', bold: true, alignment: 'center', fillColor: '#9568ff', color: '#fff' },
      { text: 'Document No', bold: true, alignment: 'center', fillColor: '#9568ff', color: '#fff' },
      { text: 'SPGL', bold: true, alignment: 'center', fillColor: '#9568ff', color: '#fff' },
      { text: 'Particular', bold: true, alignment: 'left', fillColor: '#9568ff', color: '#fff' },
      { text: 'Document Type', bold: true, alignment: 'center', fillColor: '#9568ff', color: '#fff' },
      { text: 'Reference Number', bold: true, alignment: 'center', fillColor: '#9568ff', color: '#fff' },
      { text: 'Dr Amount', bold: true, alignment: 'right', fillColor: '#9568ff', color: '#fff' },
      { text: 'Cr Amount', bold: true, alignment: 'right', fillColor: '#9568ff', color: '#fff' },
      { text: 'Current Balance', bold: true, alignment: 'right', fillColor: '#9568ff', color: '#fff' },
      { text: 'Cumulative Balance', bold: true, alignment: 'right', fillColor: '#9568ff', color: '#fff' },
      { text: 'Curr', bold: true, alignment: 'center', fillColor: '#9568ff', color: '#fff' },
      { text: 'Narration', bold: true, alignment: 'left', fillColor: '#9568ff', color: '#fff' }
    ];

    // Map rows
    const tableRows = dataArr.map((item) => {
      const dr = Number(item.drAmount) || 0;
      const cr = Number(item.crAmount) || 0;
      const currentBalanceValue = dr - cr;

      const { amount: formattedAmount, transactionType } = formatTransaction(item.accTypeId, currentBalanceValue);
      const { transactionType: runType, amount: runAmount } = formatTransaction(item.accTypeId, item.runningBalance);

      return [
        { text: dateFormatter(item.transactionDate) || '', alignment: 'center' },
        {
          text: (item.transNo && item.transNo) || item.documentNumber || '',
          alignment: 'center'
        },
        { text: item.spgl || '', alignment: 'center' },
        { text: item.accName ? `${item.accName} ${item.accountNo ? `(${item.accountNo})` : ''}` : '', alignment: 'left' },
        { text: item.docTypeName || '', alignment: 'center' },
        { text: item.referenceCode || '', alignment: 'center' },
        { text: item.drAmount ? amountFormatter(Number(item.drAmount)) : '0.00', alignment: 'right' },
        { text: item.crAmount ? amountFormatter(Number(item.crAmount)) : '0.00', alignment: 'right' },
        { text: `${formattedAmount} ${transactionType}`, alignment: 'right' },
        { text: runAmount ? `${runAmount} ${runType}` : '', alignment: 'right' },
        { text: item.currency || '', alignment: 'center' },
        { text: item.narration || '', alignment: 'left' }
      ];
    });

    const subtotalRow = [
      { text: footerRows[0].referenceCode, colSpan: 6, alignment: 'left', bold: true }, {}, {}, {}, {}, {},
      { text: amountFormatter(footerRows[0].drAmount), alignment: 'right', bold: true },
      { text: amountFormatter(footerRows[0].crAmount), alignment: 'right', bold: true },
      { text: footerRows[0].currentBal, alignment: 'right', bold: true },
      { text: '', alignment: 'right' },
      { text: '', alignment: 'center' },
      { text: '', alignment: 'left' }
    ];

    const grandTotalRow = [
      { text: footerRows[1].referenceCode, colSpan: 6, alignment: 'left', bold: true }, {}, {}, {}, {}, {},
      { text: amountFormatter(footerRows[1].drAmount), alignment: 'right', bold: true },
      { text: amountFormatter(footerRows[1].crAmount), alignment: 'right', bold: true },
      { text: footerRows[1].currentBal, alignment: 'right', bold: true },
      { text: '', alignment: 'right' },
      { text: '', alignment: 'center' },
      { text: '', alignment: 'left' }
    ];

    return [tableColumns, ...tableRows, subtotalRow, grandTotalRow];
  };

  const tableBody = generatePDFTableBody(dataArr, totalDr, totalCr);

  const docDef = createDocDef(
    {
      pageOrientation: 'landscape',
      content: [
        {
          fontSize: 8,
          table: {
            widths: [70, 70, '*', '*', '*', 60, 60, 60],
            body: [
              [
                {
                  text: 'General Ledger Report Details',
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
              // [
              //   {
              //     text: `Branch Code: ${dataArr[1]?.branchCode || ''}`,
              //     alignment: 'left',
              //     colSpan: 2
              //   },
              //   {},
              //   {
              //     text: `Branch Name: ${dataArr[1]?.branchName || ''}`,
              //     alignment: 'center',
              //     colSpan: 3
              //   },
              //   {},
              //   {},
              //   {
              //     text: `Previous Amount: ${dataArr[0]?.previousAmount || ''}`,
              //     alignment: 'right',
              //     colSpan: 3,
              //     color: '#fff'
              //   },
              //   {},
              //   {}
              // ],
              [
                {
                  text: `Account No: ${
                    queryParams?.[
                      selectedAccountMapping.get(selectedAccountType)
                        ?.accountNumberKey
                    ] || ''
                  }`,
                  alignment: 'left',
                  colSpan: 2
                },
                {},
                {
                  text: `Account Name: ${
                    queryParams?.[
                      selectedAccountMapping.get(selectedAccountType)
                        ?.accountNameKey
                    ] || ''
                  }`,
                  alignment: 'center',
                  colSpan: 3
                },
                {},
                {},
                {
                  text: `Date Range: ${dateFormatter(queryParams?.fromDate) || ''} - ${dateFormatter(queryParams?.toDate) || ''}`,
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
              return i === 0 || i === node.table.widths.length
                ? 'black'
                : 'gray';
            }
          }
        },
        { text: '.', color: '#fff' },
        {
          // layout: 'lightHorizontalLines', // optional
          fontSize: 8,
          table: {
            headerRows: 1,
            widths: [50, 50, 20, 50, 50, 40, 70, 70, 70, 70, 40, 80],
            body: tableBody
          },
          layout: {
            hLineColor: 'gray',
            vLineColor: 'gray'
          }
        }
      ]
    },
    LEDGER_TXT
  );

  const printPDFprint = (content) => {
    pdfMake.createPdf(content, undefined, undefined, vfs_fonts).print();
  };

  const printPDF = (content, fileName) => {
    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(fileName)}.pdf`);
  };

  const actionIcons = [
    {
      icon: <FaEye color="white" size={14} />,
      handler: (item) => {
        setDocumentId(item?.documentId || item?.moduleWiseTransactionId);
        setShow(true);
      },
      bgColor: 'btn-primary',
      tooltip: 'Details',
      isShow: ({ original: item = {} }) => {
        if (Number(item?.documentId) || Number(item?.moduleWiseTransactionId)) {
          return true;
        }
        return false;
      }
    }
  ];

  return (
    <div>
      {!isEmptyObject(queryParams) ? (
        <div className="bg-white rounded">
          <div className="d-flex justify-content-end gap-2 mb-2 me-3">
            <CommonTooltip text={'Print'}>
              <button
                onClick={() => printPDFprint(docDef, LEDGER_TXT)}
                className={`btn btn-primary shadow sharp me-1`}
                disabled={isLoading || ledgerDataLoading}>
                <BsPrinter className="fs-3" />
              </button>
            </CommonTooltip>

            <CommonTooltip text={'PDF'}>
              <button
                onClick={() => printPDF(docDef, LEDGER_TXT)}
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
                  <td colSpan={3} className="text-center">
                    General Ledger Report Details
                  </td>
                </tr>

                <tr>
                  <td className="p-2 text-start" style={{ width: '33.33%' }}>
                    Account No:{' '}
                    {queryParams?.[
                      selectedAccountMapping.get(selectedAccountType)
                        ?.accountNumberKey
                    ] || ''}
                  </td>
                  <td className="p-2 text-center" style={{ width: '33.33%' }}>
                    Account Name:{' '}
                    {queryParams?.[
                      selectedAccountMapping.get(selectedAccountType)
                        ?.accountNameKey
                    ] || ''}
                  </td>
                  <td className="p-2 text-end" style={{ width: '33.33%' }}>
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
              footerRows={footerRows}
              actionIcons={actionIcons}
              isHeaderSticky={true}
              isFooterSticky={true}
              page={pageNumber}
              setPage={setPageNumber}
              size={pageSize}
              setSize={setPageSize}
              totalPages={apiData?.totalPages ?? 1}
              totalRecords={apiData?.totalRecords ?? 1}
              canPaginate={true}
            />
          </div>
        </div>
      ) : (
        <div className="alert alert-info" role="alert">
          <p className="m-0 text-success text-center fs-5">
            Please filter to view <strong>report</strong> data
          </p>
        </div>
      )}
      {!!documentId && (
        <General show={show} handleClose={handleClose} id={documentId} />
      )}
    </div>
  );
};

export default LedgerReportGeneralPreview;

