import React, { useEffect, useRef, useState } from 'react';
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
import CommonTable from '../../../components/common/CommonTable';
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

  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);

  const reportRef = useRef();

  const queryParams = params;
  const selectedAccountType = parseInt(queryParams?.filteringAccountType) || 0;

  // const { data, isLoading: ledgerDataLoading } = useGET(
  //   API.GetSupplierLedgerReport,
  //   queryParams,
  //   // Boolean(Object.values(queryParams).length)
  //   false
  // );

  const onSuccess = (message, data) => {
    const apiData = data?.length > 0 ? data : [];

    const { totalDr, totalCr } = calculateTotals(apiData);
    setDataArr(apiData);
    setTotalCr(totalCr);
    setTotalDr(totalDr);
  };

  const mapFormToModel = (formData, reqModelTemplate) => {
    const result = {};

    for (const key in reqModelTemplate) {
      if (
        formData.hasOwnProperty(key) &&
        formData[key] !== undefined &&
        formData[key] !== null
      ) {
        const defaultVal = reqModelTemplate[key];

        if (defaultVal === null && !isNaN(formData[key])) {
          result[key] = parseInt(formData[key], 10);
        } else {
          result[key] = formData[key];
        }
      } else {
        result[key] = reqModelTemplate[key];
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
          fromDate: '',
          toDate: '',
          chartOfAccountId: null,
          dateFilter: '',
          voucherCategoryId: null,
          referenceCode: null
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
        reconGlIds: queryParams?.reconGlIds?.map((item) => item?.value)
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
  }, [queryParams]);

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
      accessorKey: 'valueDate',
      size: 100,
      cell: ({ getValue }) => `${dateFormatter(getValue())}`,
      filterFn: 'dateFilter'
    },
    {
      header: 'Document No.',
      id: 'docNum',
      accessorKey:
        selectedAccountType === postingKeyTypes.GL
          ? 'transNo'
          : 'documentNumber'
    },
    { header: 'Recon GL', accessorKey: 'reconGlName' },
    {
      header: 'Particular',
      accessorKey: 'accName',
      cell: ({ getValue, row }) => {
        const displayValue = getValue() ?? '';
        const accountNo = row?.accountNo ? `(${row.accountNo})` : '';
        return `${displayValue} ${accountNo}`;
      }
    },
    { header: 'Document Type', accessorKey: 'docTypeName' },
    { header: 'Reference Number', accessorKey: 'referenceCode' },
    {
      header: 'Dr. Amount',
      id: 'drAmount',
      accessorKey: 'transactionAmount',
      cell: ({ getValue }) => {
        const value = parseInt(getValue());
        return value > 0 ? amountFormatter(value) : 0;
      },
      meta: {
        align: 'right'
      }
    },
    {
      header: 'Cr. Amount',
      id: 'crAmount',
      accessorKey: 'transactionAmount',
      cell: ({ getValue }) => {
        const value = parseInt(getValue());
        return value < 0 ? amountFormatter(Math.abs(value)) : 0;
      },
      meta: {
        align: 'right'
      }
    },
    {
      header: 'Current Balance',
      id: 'currentBal',
      accessorKey: 'transactionAmount',
      cell: ({ getValue, row }) => {
        const { amount, transactionType } = formatTransaction(
          row?.['accTypeId'],
          getValue()
        );
        return `${amount} ${transactionType}`;
      },
      meta: {
        align: 'right'
      }
    },
    {
      header: 'Cumulative Balance',
      accessorKey: 'runningBalance',
      cell: ({ getValue, row }) => {
        const { amount, transactionType } = formatTransaction(
          row?.['accTypeId'],
          getValue()
        );
        return `${amount} ${transactionType}`;
      },
      meta: {
        align: 'right'
      }
    },
    {
      header: 'Curr',
      accessorKey: 'currency',
      size: 40,
      enableSorting: false,
      enableGlobalFilter: false,
      enableColumnFilter: false
    },
    {
      header: 'Narration',
      accessorKey: 'narration',
      cell: ({ getValue }) => (
        <>
          <CustomOverlay body={getValue()} />
        </>
      )
    }
  ];

  const handleExportExcel = () => {
    const transformProperties = (obj) => {
      const { transactionType, amount } = formatTransaction(
        obj?.['accTypeId'],
        obj?.transactionAmount
      );
      const { transactionType: runningTranType, amount: runningAmount } =
        formatTransaction(obj?.['accTypeId'], obj?.runningBalance);

      return {
        'Document Date': obj?.valueDate ? dateFormatter(obj?.valueDate) : '',
        'Document No':
          (selectedAccountType === postingKeyTypes.GL
            ? obj?.transNo
            : obj?.documentNumber) ?? '',
        SPGL: obj?.spgl ?? '',
        Particular: obj?.accName
          ? `${obj.accName} ${obj.accountNo ? `(${obj.accountNo})` : ''}`
          : '',
        'Document Type': obj?.docTypeName ?? '',
        'Reference Number': obj?.referenceCode ?? '',
        'Dr. Amount':
          obj?.transactionAmount > 0
            ? amountFormatter(obj?.transactionAmount)
            : // ? amountFormatter(obj?.transactionAmount)
              0,
        'Cr. Amount':
          obj?.transactionAmount < 0
            ? amountFormatter(Math.abs(obj?.transactionAmount))
            : // ? amountFormatter(Math.abs(obj?.transactionAmount))
              0,
        // Balance: amountFormatter(obj?.runningBalance),
        'Current Balance': `${amount} ${transactionType}`,
        'Cumulative Balance': `${runningAmount} ${runningTranType}`,
        Curr: obj?.currency ?? '',
        Narration: obj?.narration ?? ''
      };
    };

    const { transactionType: currentTotType, amount: currentTotAmt } =
      formatTransaction(0, totalDr + totalCr);

    const grandTotal = {
      'Document Date': '',
      'Document No': '',
      SPGL: '',
      'Document Type': 'Total',
      'Dr. Amount': amountFormatter(Math.abs(totalDr)),
      'Cr. Amount': amountFormatter(Math.abs(totalCr)),
      'Current Balance': `${currentTotAmt} ${currentTotType}`
    };

    exportToExcel(
      dataArr,
      LEDGER_TXT,
      setIsLoading,
      transformProperties,
      true,
      grandTotal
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
      valueDate,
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
      const { transactionType, amount } = formatTransaction(
        accTypeId,
        transactionAmount
      );
      const { transactionType: runBalTransactionType, amount: runBalAmount } =
        formatTransaction(accTypeId, runningBalance);
      return {
        valueDate: dateFormatter(valueDate) || '',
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
        drAmount:
          transactionAmount > 0 ? amountFormatter(transactionAmount) : 0,
        crAmount:
          transactionAmount < 0
            ? amountFormatter(Math.abs(transactionAmount))
            : 0,
        curBalance: amount ? `${amount} ${transactionType}` : '',
        runningBalance: amount
          ? `${runBalAmount} ${runBalTransactionType}`
          : '',
        // runningBalance: amount || '',
        currency: currency || '',
        narration: narration || ''
      };
    }
  );

  const tableBody = [
    tableColumns,
    ...tableRows?.map((item) => [
      {
        text: item['valueDate'],
        alignment: ''
      },
      {
        text: item['documentNumber'],
        alignment: ''
      },
      {
        text: item['spgl'],
        alignment: ''
      },
      {
        text: item['particular'],
        alignment: ''
      },
      {
        text: item['docTypeName'],
        alignment: ''
      },
      {
        text: item['referenceCode'],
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
        text: `${item['curBalance']}`,
        alignment: 'right'
      },
      {
        text: `${item['runningBalance']}`,
        alignment: 'right'
      },
      {
        text: item['currency'],
        alignment: 'center'
      },
      {
        text: item['narration'],
        alignment: 'center'
      }
    ]),
    [
      {},
      {},
      {},
      {},
      {},
      {
        text: 'Total',
        alignment: '',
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
      {},
      {},
      {}
    ]
  ];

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

                {/* <tr className="  ">
                  <td className="p-2  text-start">
                    Branch Code: {dataArr[1]?.branchCode}
                  </td>
                  <td className="p-2  text-center ml-2">
                    Branch Name: {dataArr[1]?.branchName}
                  </td>{' '}
                </tr> */}
                {/* <td className="p-2  text-end">
                    Previous Amount:{' '}
                    {dataArr[0]?.previousAmount
                      ? Math.abs(dataArr[0]?.previousAmount)
                      : 0}
                  </td> */}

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

            {/* <CommonTable
              isLoading={ledgerDataLoading}
              headings={headingsLedgerReports}
              data={dataArr}
              page={0}
              disablePagination={true}
              size={0}
              checkPermission={true}
              actionIcons={actionIcons}
              enableSearch={true}
              isActionSticky>
              {dataArr?.length > 0 && (
                <tr>
                  <td colSpan={7} className="text-end">
                    <strong>Total</strong>
                  </td>
                  <td className="text-end">
                    <strong>{amountFormatter(totalDr)}</strong>
                  </td>
                  <td className="text-end">
                    <strong>{amountFormatter(Math.abs(totalCr))}</strong>
                  </td>
                  <td className="text-end">
                    <strong>
                      {(() => {
                        const { amount, transactionType } =
                          formatTransaction(0, totalDr + totalCr) || {};
                        return `${amount} ${transactionType}`;
                      })()}
                    </strong>
                  </td>
                </tr>
              )}
            </CommonTable> */}

            <DataTable
              isLoading={ledgerDataLoading}
              columns={columns}
              data={dataArr ?? []}
              footerRows={[
                {
                  sl: '',
                  valueDate: '',
                  docNum: '',
                  reconGlName: '',
                  accName: '',
                  docTypeName: '',
                  referenceCode: 'Grand Total: ',
                  drAmount: amountFormatter(totalDr),
                  crAmount: amountFormatter(Math.abs(totalCr)),
                  currentBal: (() => {
                    const { amount, transactionType } =
                      formatTransaction(0, totalDr + totalCr) || {};
                    return `${amount} ${transactionType}`;
                  })(),
                  runningBalance: '',
                  currency: '',
                  narration: ''
                }
              ]}
              actionIcons={actionIcons}
              isHeaderSticky={true}
              isFooterSticky={true}
              canPaginate={false}

              // showColFilter={false}
              // {...(comeBackIdentity
              //   ? {
              //       highlightValue: comeBackIdentity,
              //       highlightKey: 'accountId'
              //     }
              //   : null)}
              // highlightValue={'2171'}
              // highlightKey="accountId"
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

