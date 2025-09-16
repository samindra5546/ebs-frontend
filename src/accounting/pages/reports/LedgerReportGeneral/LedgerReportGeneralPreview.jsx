import React, { useEffect, useRef, useState, useMemo } from 'react';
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
import { toast } from 'react-toastify';
// import CommonTable from '../../../components/common/CommonTable';
import { postingKeyTypes } from '../../../utils/constants';
import DataTable from '../../../components/common/DataTable/DataTable';
import { CustomOverlay } from '../../../components/common/DataTable/TableHelpers';
import accountingAxiosInstance from '../../../../accounting/utils/accountingAxiosInstance';
import { exportStyledXL } from '../../..//utils/exportXL';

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
  const [pageSize, setPageSize] = useState(20);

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

  useEffect(() => {
    setPageNumber(1);
    setPageSize(20);
  }, [params]);

  const onError = (errors) => {
    setDataArr([]);
    toast.error(errors.response.data.message);
  };

  const fetchAllDataForExport = async () => {
    if (isEmptyObject(queryParams)) return { allData: [], data: {} };

    const formData = {
      ...queryParams,
      documentTypeIds: queryParams?.documentTypeIds?.map((item) => item?.value),
      reconGlIds: queryParams?.reconGlIds?.map((item) => item?.value),
      pageNumber: 1,
      pageSize: apiData?.totalRecords || 1000
    };

    const modelMappedData = mapFormToModel(
      formData,
      selectedAccountMapping.get(selectedAccountType)?.reqModel
    );

    try {
      const response = await accountingAxiosInstance.post(
        selectedAccountMapping.get(selectedAccountType)?.url,
        {
          ...modelMappedData,
          referenceCode: modelMappedData?.referenceCode?.toString()
        }
      );

      const data = response?.data?.data;

      const allData =
        data?.details?.map(({ accName, accountNo, ...rest }) => {
          const displayValue = accountNo
            ? `${accName} (${accountNo})`
            : accName;
          return { ...rest, accName: displayValue };
        }) || [];

      return { allData, data };
    } catch (err) {
      throw err;
    }
  };

  const footerRows = useMemo(() => {
    if (!apiData) return [];

    const pageTotal = apiData.pageWiseTotalBalance || {};
    const grandTotal = apiData.grandTotalBalance || {};

    const formatDrCr = (dr, cr) => {
      const balance = parseFloat(dr || 0) - parseFloat(cr || 0);
      if (balance > 0) return `${amountFormatter(balance.toFixed(2))} Dr.`;
      if (balance < 0)
        return `${amountFormatter(Math.abs(balance).toFixed(2))} Cr.`;
      return '0.00';
    };

    return [
      {
        referenceCode: 'Page Sub Total:',
        drAmount: amountFormatter(pageTotal?.drAmount) || '0.00',
        crAmount: amountFormatter(pageTotal?.crAmount) || '0.00',
        runningBalance: '',
        currentBal: formatDrCr(pageTotal?.drAmount, pageTotal?.crAmount),
        alignment: 'right'
      },
      {
        referenceCode: 'Grand Total:',
        drAmount: amountFormatter(grandTotal?.drAmount) || '0.00',
        crAmount: amountFormatter(grandTotal?.crAmount) || '0.00',
        runningBalance: '',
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
    onSuccess,
    onError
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
      totalDr += Number(transaction.drAmount) || 0;
      totalCr += Number(transaction.crAmount) || 0;
    });

    return {
      totalDr,
      totalCr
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
      accessorKey: 'documentNumber',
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
      filterFn: 'customFilter',
      cell: ({ getValue }) => amountFormatter(getValue())
    },
    {
      header: 'Cr. Amount',
      id: 'crAmount',
      enableSorting: false,
      accessorKey: 'crAmount',
      meta: {
        align: 'right'
      },
      filterFn: 'customFilter',
      cell: ({ getValue }) => amountFormatter(getValue())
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

  const handleExportExcel = async () => {
    setIsLoading(true);
    try {
      const { allData } = await fetchAllDataForExport();
      const transformProperties = (obj) => {
        const dr = Number(obj.drAmount) || 0;
        const cr = Number(obj.crAmount) || 0;
        const currentBalanceValue = dr - cr;

        const { amount: currentAmt, transactionType: currentType } =
          formatTransaction(obj.accTypeId, currentBalanceValue);
        const { amount: runAmt, transactionType: runType } = formatTransaction(
          obj.accTypeId,
          obj.runningBalance
        );

        return {
          transactionDate: obj.transactionDate
            ? dateFormatter(obj.transactionDate)
            : '',
          documentNumber: obj.documentNumber || '',
          accName: obj.accName || '',
          docTypeName: obj.docTypeName || '',
          referenceCode: obj.referenceCode || '',
          drAmount: dr,
          crAmount: cr,
          currentBal: currentAmt,
          currentType,
          runningBalance: runAmt,
          cumulativeType: runType,
          currency: obj.currency || '',
          narration: obj.narration || ''
        };
      };

      // Transform main data
      const excelData = allData.map(transformProperties);
      const pageTotal = apiData.pageWiseTotalBalance || {};
      const grandTotal = apiData.grandTotalBalance || {};

      // Subtotal & Grand total rows (footerRows assumed available in scope)
      const subTotalRow = {
        transactionDate: '',
        documentNumber: '',
        accName: '',
        docTypeName: '',
        referenceCode: 'Page Sub Total: ',
        drAmount: Math.abs(parseFloat(pageTotal?.drAmount)),
        crAmount: Math.abs(parseFloat(pageTotal?.crAmount)),
        currentBal: Math.abs(parseFloat(pageTotal?.currentAmount)),
        currentType: parseFloat(pageTotal?.currentAmount) >= 0 ? 'Dr.' : 'Cr.',
        runningBalance: '',
        cumulativeType: '',
        currency: '',
        narration: ''
      };

      const grandTotalRow = {
        transactionDate: '',
        documentNumber: '',
        accName: '',
        docTypeName: '',
        referenceCode: 'Grand Total: ',
        drAmount: Math.abs(parseFloat(grandTotal?.drAmount)),
        crAmount: Math.abs(parseFloat(grandTotal?.crAmount)),
        currentBal: Math.abs(parseFloat(grandTotal?.currentAmount)),
        currentType: parseFloat(grandTotal?.currentAmount) >= 0 ? 'Dr.' : 'Cr.',
        runningBalance: '',
        cumulativeType: '',
        currency: '',
        narration: ''
      };

      // Column definitions for Excel export
      const decoration = [
        { key: 'transactionDate', label: 'Document Date', width: 20 },
        { key: 'documentNumber', label: 'Document No', width: 20 },
        { key: 'accName', label: 'Particular', width: 20 },
        { key: 'docTypeName', label: 'Document Type', width: 20 },
        { key: 'referenceCode', label: 'Reference Number', width: 20 },
        {
          key: 'drAmount',
          label: 'Dr. Amount',
          width: 20,
          format: '#,##0.00',
          align: 'right'
        },
        {
          key: 'crAmount',
          label: 'Cr. Amount',
          width: 20,
          format: '#,##0.00',
          align: 'right'
        },
        {
          key: 'currentBal',
          label: 'Current Balance',
          width: 20,
          format: '#,##0.00',
          align: 'right'
        },
        { key: 'currentType', label: ' ', width: 20 },
        {
          key: 'runningBalance',
          label: 'Cumulative Balance',
          width: 20,
          format: '#,##0.00',
          align: 'right'
        },
        { key: 'cumulativeType', label: ' ', width: 20 },
        { key: 'currency', label: 'Curr', width: 20 },
        { key: 'narration', label: 'Narration', width: 100 }
      ];

      const accountNumber =
        queryParams?.[
          selectedAccountMapping.get(selectedAccountType)?.accountNumberKey
        ] || '';
      const accountName =
        queryParams?.[
          selectedAccountMapping.get(selectedAccountType)?.accountNameKey
        ] || '';
      const dateRangeText = `${dateFormatter(queryParams?.fromDate) || ''} - ${dateFormatter(queryParams?.toDate) || ''}`;

      const topHeaders = [
        [
          {
            title: LEDGER_TXT,
            colspan: decoration.length,
            align: 'center',
            fontSize: 14,
            bold: true
          }
        ],
        [
          {
            title: `Account Number: ${accountNumber || ''}    |    Account Name: ${accountName || ''}    |    Date Range: ${dateRangeText || ''}`,
            colspan: decoration.length,
            align: 'center',
            fontSize: 10
          }
        ],
        []
      ];

      await exportStyledXL({
        topHeaders,
        treeData: excelData,
        filename: getFormattedFileName(LEDGER_TXT),
        decorationStyle: decoration,
        extraRow: [subTotalRow, grandTotalRow],
        setIsLoading
      });
    } catch (err) {
      toast.error('Failed to export Excel');
    } finally {
      setIsLoading(false);
    }
  };

  const generatePDFTableBody = (dataArr, footerRows) => {
    // Table header
    const tableColumns = [
      {
        text: 'Document Date',
        bold: true,
        alignment: 'center',
        fillColor: '#14A5AB',
        color: '#fff'
      },
      {
        text: 'Document No',
        bold: true,
        alignment: 'center',
        fillColor: '#14A5AB',
        color: '#fff'
      },
      {
        text: 'Particular',
        bold: true,
        alignment: 'left',
        fillColor: '#14A5AB',
        color: '#fff'
      },
      {
        text: 'Document Type',
        bold: true,
        alignment: 'center',
        fillColor: '#14A5AB',
        color: '#fff'
      },
      {
        text: 'Reference Number',
        bold: true,
        alignment: 'center',
        fillColor: '#14A5AB',
        color: '#fff'
      },
      {
        text: 'Dr Amount',
        bold: true,
        alignment: 'right',
        fillColor: '#14A5AB',
        color: '#fff'
      },
      {
        text: 'Cr Amount',
        bold: true,
        alignment: 'right',
        fillColor: '#14A5AB',
        color: '#fff'
      },
      {
        text: 'Current Balance',
        bold: true,
        alignment: 'right',
        fillColor: '#14A5AB',
        color: '#fff'
      },
      {
        text: 'Cumulative Balance',
        bold: true,
        alignment: 'right',
        fillColor: '#14A5AB',
        color: '#fff'
      },
      {
        text: 'Curr',
        bold: true,
        alignment: 'center',
        fillColor: '#14A5AB',
        color: '#fff'
      },
      {
        text: 'Narration',
        bold: true,
        alignment: 'center',
        fillColor: '#14A5AB',
        color: '#fff'
      }
    ];

    // Data rows
    const tableRows = dataArr.map((item) => {
      const dr = Number(item.drAmount) || 0;
      const cr = Number(item.crAmount) || 0;
      const currentBalanceValue = dr - cr;

      const { amount: formattedAmount, transactionType } = formatTransaction(
        item.accTypeId,
        currentBalanceValue
      );
      const { transactionType: runType, amount: runAmount } = formatTransaction(
        item.accTypeId,
        item.runningBalance
      );

      return [
        {
          text: dateFormatter(item.transactionDate) || '',
          alignment: 'center'
        },
        { text: item.documentNumber || '', alignment: 'center' },
        { text: item.accName || '', alignment: 'left' },
        { text: item.docTypeName || '', alignment: 'center' },
        { text: item.referenceCode || '', alignment: 'center' },
        {
          text: item.drAmount ? amountFormatter(Number(item.drAmount)) : '0.00',
          alignment: 'right'
        },
        {
          text: item.crAmount ? amountFormatter(Number(item.crAmount)) : '0.00',
          alignment: 'right'
        },
        { text: `${formattedAmount} ${transactionType}`, alignment: 'right' },
        {
          text: runAmount ? `${runAmount} ${runType}` : '',
          alignment: 'right'
        },
        { text: item.currency || '', alignment: 'center' },
        { text: item.narration || '', alignment: 'left' }
      ];
    });

    // Subtotal row
    const subtotalRow = [
      {
        text: footerRows[0].referenceCode,
        colSpan: 5,
        alignment: 'right',
        bold: true
      },
      {},
      {},
      {},
      {},
      { text: footerRows[0].drAmount, alignment: 'right', bold: true },
      { text: footerRows[0].crAmount, alignment: 'right', bold: true },
      { text: footerRows[0].currentBal, alignment: 'right', bold: true },
      { text: '', alignment: 'right' },
      { text: '', alignment: 'center' },
      { text: '', alignment: 'left' }
    ];

    // Grand total row
    const grandTotalRow = [
      {
        text: footerRows[1].referenceCode,
        colSpan: 5,
        alignment: 'right',
        bold: true
      },
      {},
      {},
      {},
      {},
      { text: footerRows[1].drAmount, alignment: 'right', bold: true },
      { text: footerRows[1].crAmount, alignment: 'right', bold: true },
      { text: footerRows[1].currentBal, alignment: 'right', bold: true },
      { text: '', alignment: 'right' },
      { text: '', alignment: 'center' },
      { text: '', alignment: 'left' }
    ];

    return [tableColumns, ...tableRows, subtotalRow, grandTotalRow];
  };

  const handlePrintPDF = async (print = false) => {
    setIsLoading(true);
    try {
      const { allData, data } = await fetchAllDataForExport();

      const totalDr = allData.reduce(
        (sum, t) => sum + (Number(t.drAmount) || 0),
        0
      );
      const totalCr = allData.reduce(
        (sum, t) => sum + (Number(t.crAmount) || 0),
        0
      );

      const formatDrCr = (dr, cr) => {
        const balance = parseFloat(dr || 0) - parseFloat(cr || 0);
        if (balance > 0) return `${balance.toFixed(2)} Dr.`;
        if (balance < 0) return `${Math.abs(balance).toFixed(2)} Cr.`;
        return '0.00';
      };

      const fullFooterRows = [
        {
          referenceCode: 'Grand Total:',
          drAmount: totalDr,
          crAmount: totalCr,
          runningBalance: '',
          currentBal: formatDrCr(totalDr, totalCr),
          alignment: 'right'
        }
      ];

      const tableBody = generatePDFTableBody(allData, footerRows);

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
                hLineColor: (i, node) =>
                  i === 0 || i === node.table.body.length ? 'black' : 'gray',
                vLineColor: (i, node) =>
                  i === 0 || i === node.table.widths.length ? 'black' : 'gray'
              }
            },
            { text: '.', color: '#fff' },
            {
              fontSize: 8,
              table: {
                headerRows: 1,
                widths: [50, 50, 30, 65, 70, 60, 60, 70, 70, 40, 100],
                body: tableBody
              },
              layout: { hLineColor: 'gray', vLineColor: 'gray' }
            }
          ]
        },
        LEDGER_TXT
      );

      if (print) printPDFprint(docDef);
      else printPDF(docDef, LEDGER_TXT); // open print dialog
    } catch (err) {
      toast.error(err?.message || 'Failed to print PDF');
    } finally {
      setIsLoading(false);
    }
  };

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
        setDocumentId(item?.moduleWiseTransactionId);
        setShow(true);
      },
      bgColor: 'btn-primary',
      tooltip: 'Details',
      isShow: ({ original: item = {} }) => {
        if (Number(item?.moduleWiseTransactionId)) {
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
                onClick={() => handlePrintPDF(true)}
                className={`btn btn-primary shadow sharp me-1`}
                disabled={isLoading || ledgerDataLoading}>
                <BsPrinter className="fs-3" />
              </button>
            </CommonTooltip>

            <CommonTooltip text={'PDF'}>
              <button
                onClick={() => handlePrintPDF()}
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
                    {selectedAccountType === postingKeyTypes.GL
                      ? `General Ledger`
                      : selectedAccountType === postingKeyTypes.Vendor
                        ? 'Supplier'
                        : 'Customer'}{' '}
                    Report Details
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

