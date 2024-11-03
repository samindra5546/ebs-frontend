import React, { useRef, useState, useEffect } from 'react';
import { Table } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';
import CommonTable from '../../../components/common/CommonTable';

import pdfMake from 'pdfmake/build/pdfmake.js';
import { vfs_fonts } from '../vfs_fonts';
import useGET from '../../../hooks/use-get.hook';
import CommonTooltip from '../../../components/common/CommonTooltip';
import { dateFormatter } from '../../../../utilities/dateFormatter';
import amountFormatter from '../../../utils/other-text';
import formatTransaction from '../transactionHelper';
import { FaList } from 'react-icons/fa';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';

pdfMake.vfs = vfs_fonts;
// eslint-disable-next-line no-import-assign
pdfMake.fonts = {
  poppins: {
    normal: 'poppinsRegular',
    bold: 'poppinsBold'
  }
};

const { CUST_LEDGER_TXT } = BREADCRUMB_TEXT.report;

const CustomerLedgerReportPreview = ({ params }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [transactionId, setTransactionId] = useState('');

  const [totalCr, setTotalCr] = useState(0);
  const [totalDr, setTotalDr] = useState(0);

  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);

  // const location = useLocation();
  const reportRef = useRef();

  // Access search parameters from the location object
  // const searchParams = new URLSearchParams(location.search);
  // const queryParams = {};
  // for (const [key, value] of searchParams.entries()) {
  //   queryParams[key] = value;
  // }

  const queryParams = params;

  // const {
  //   data,
  //   isLoading: ledgerDataLoading
  //   // isError,
  //   // error,
  //   // refetch,
  //   // isSuccess
  // } = useGET(
  //   API.GetLedgerReports,
  //   queryParams,
  //   Boolean(Object.values(queryParams).length)
  // );

  const dataArr = [
    {
      documentNumber: '',
      documentId: '',
      transactionDate: '',
      valueDate: '',
      customerNo: '',
      customerName: '',
      customerId: null,
      agencyCode: '',
      docTypeId: null,
      docTypeName: '',
      currency: 'BDT',
      SPGL: '',
      narration: 'Opening Balance',
      transactionAmount: '',
      runningBalance: '4506959.73'
    },
    {
      documentNumber: 'JV-10020240630DZ0001',
      documentId: 190, //(moduleWiseTransactionMasterId)
      transactionDate: '2024-06-30T00:00:00',
      valueDate: '2023-12-31T00:00:00',
      customerNo: '200010005',
      customerName: 'Paid-Up Capital',
      customerId: 1,
      agencyCode: '100',
      docTypeId: 12, //(voucherCategoryId)
      docTypeName: 'Vendor Invoice (KA)', //(voucherCategoryName)
      currency: 'BDT',
      SPGL: 'Advance To Supplier (A)',
      narration: 'Invoice payment',
      transactionAmount: '4506959.73',
      runningBalance: '4506959.73'
    },
    {
      documentNumber: 'CR-10020240702XE0001',
      documentId: 190,
      transactionDate: '2024-07-02T00:00:00',
      valueDate: '2024-01-01T00:00:00',
      customerNo: '200050261',
      customerName: 'Air India Express',
      customerId: 1,
      agencyCode: '100',
      docTypeId: 12,
      docTypeName: 'Vendor Invoice (KA)',
      currency: 'BDT',
      SPGL: '',
      narration: 'Invoice payment',
      transactionAmount: '5881000.00',
      runningBalance: '10387959.73'
    },
    {
      documentNumber: 'CP-10020240701GY0001',
      documentId: 211,
      transactionDate: '2024-07-01T00:00:00',
      valueDate: '2024-01-01T00:00:00',
      customerNo: '400020137',
      customerName: 'Mobile & Phone Bill',
      customerId: 1,
      agencyCode: '100',
      docTypeId: 12,
      docTypeName: 'Vendor Invoice (KA)',
      currency: 'BDT',
      SPGL: '',
      narration: 'Invoice payment',
      transactionAmount: '-250.00',
      runningBalance: '10387709.73'
    },
    {
      documentNumber: 'CP-10020240701RJ0001',
      documentId: 212,
      docTypeName: 'Vendor Invoice (KA)',
      narration: 'Invoice payment',
      transactionDate: '2024-07-01T00:00:00',
      valueDate: '2024-01-01T00:00:00',
      customerNo: '400020299',
      customerName: 'Office Entertainment Cost',
      customerId: 1,
      agencyCode: '100',
      docTypeId: 12,
      docTypeName: 'Vendor Invoice (KA)',
      currency: 'BDT',
      SPGL: '',
      narration: 'Invoice payment',
      transactionAmount: '-7980.00',
      runningBalance: '10379729.73'
    },
    {
      documentNumber: 'CP-10020240701XF0001',
      documentId: 213,
      transactionDate: '2024-07-01T00:00:00',
      valueDate: '2024-01-01T00:00:00',
      customerNo: '400020262',
      customerName: 'Network & IT Maintenance',
      customerId: 1,
      agencyCode: '100',
      docTypeId: 12,
      docTypeName: 'Vendor Invoice (KA)',
      currency: 'BDT',
      SPGL: '',
      narration: 'Invoice payment',
      transactionAmount: '-15960.00',
      runningBalance: '10363769.73'
    },
    {
      documentNumber: 'CP-10020240701HH0001',
      documentId: 214,
      transactionDate: '2024-07-01T00:00:00',
      valueDate: '2024-01-01T00:00:00',
      customerNo: '400020299',
      customerName: 'Office Entertainment Cost',
      customerId: 1,
      agencyCode: '100',
      docTypeId: 12,
      docTypeName: 'Vendor Invoice (KA)',
      currency: 'BDT',
      SPGL: '',
      narration: 'Invoice payment',
      transactionAmount: '-2000.00',
      runningBalance: '10361769.73'
    },
    {
      documentNumber: 'CP-10020240701NX0001',
      documentId: 215,
      transactionDate: '2024-07-01T00:00:00',
      valueDate: '2024-01-01T00:00:00',
      customerNo: '400020191',
      customerName: 'Office Expense',
      customerId: 1,
      agencyCode: '100',
      docTypeId: 12,
      docTypeName: 'Vendor Invoice (KA)',
      currency: 'BDT',
      SPGL: '',
      narration: 'Invoice payment',
      transactionAmount: '-200.00',
      runningBalance: '10361569.73'
    },
    {
      documentNumber: 'CP-10020240701HP0001',
      documentId: 216,
      transactionDate: '2024-07-01T00:00:00',
      valueDate: '2024-01-01T00:00:00',
      customerNo: '400020280',
      customerName: 'Printing and stationary',
      customerId: 1,
      agencyCode: '100',
      docTypeId: 12,
      docTypeName: 'Vendor Invoice (KA)',
      currency: 'BDT',
      SPGL: '',
      narration: 'Invoice payment',
      transactionAmount: '-395.00',
      runningBalance: '10361174.73'
    },
    {
      documentNumber: 'CP-10020240701IA0001',
      documentId: 217,
      transactionDate: '2024-07-01T00:00:00',
      valueDate: '2024-01-01T00:00:00',
      customerNo: '400020262',
      customerName: 'Network & IT Maintenance',
      customerId: 1,
      agencyCode: '100',
      docTypeId: 12,
      docTypeName: 'Vendor Invoice (KA)',
      currency: 'BDT',
      SPGL: '',
      narration: 'Invoice payment',
      transactionAmount: '-560.00',
      runningBalance: '10360614.73'
    },
    {
      documentNumber: 'CP-10020240701XY0001',
      documentId: 218,
      transactionDate: '2024-07-01T00:00:00',
      valueDate: '2024-01-01T00:00:00',
      customerNo: '400020271',
      customerName: 'Deportee Charges',
      customerId: 1,
      agencyCode: '100',
      docTypeId: 12,
      docTypeName: 'Vendor Invoice (KA)',
      currency: 'BDT',
      SPGL: '',
      narration: 'Invoice payment',
      transactionAmount: '-51398.00',
      runningBalance: '10309216.73'
    }
  ];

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
      totalCr: -totalCr // Adding '-' to totalCr
    };
  };

  useEffect(() => {
    const { totalDr, totalCr } = calculateTotals(dataArr);
    setTotalCr(totalCr);
    setTotalDr(totalDr);
  }, [dataArr]);

  const headingsLedgerReports = [
    {
      label: 'Doc. Date',
      className: 'w-auto',
      key: 'valueDate',
      render: (value) => dateFormatter(value)
    },
    {
      label: 'Document No',
      className: 'w-auto',
      key: 'documentNumber'
    },
    {
      label: 'SPGL',
      className: 'w-auto',
      key: 'SPGL'
    },
    {
      label: 'Document Type',
      className: 'w-auto',
      key: 'docTypeName'
    },

    {
      label: 'Dr. Amount',
      className: 'w-auto text-end',
      key: 'transactionAmount',
      render: (value) => (value > 0 ? amountFormatter(value) : 0)
    },
    {
      label: 'Cr. Amount',
      className: 'w-auto text-end',
      key: 'transactionAmount',
      render: (value) => (value < 0 ? amountFormatter(Math.abs(value)) : 0)
    },
    {
      label: 'Balance',
      className: 'w-auto text-end',
      key: 'runningBalance'
      // render: (value) => {
      //   const { amount, transactionType } = formatTransaction(
      //     queryParams?.['accTypeId'],
      //     value
      //   );
      //   return `${amount} ${transactionType}`;
      // }
      // render: (value) => amountFormatter(value)
    },
    {
      label: 'Currency',
      className: 'w-auto',
      key: 'currency'
    },
    {
      label: 'Narration',
      className: 'w-auto',
      key: 'narration'
    }
  ];

  const handleExportExcel = () => {
    const transformProperties = (obj) => {
      const { transactionType, amount } = formatTransaction(
        queryParams?.['accTypeId'],
        obj?.runningBalance
      );
      return {
        'TXN Date': dateFormatter(obj?.transactionDate)
          ? dateFormatter(obj?.transactionDate)
          : '',
        'Clearing Date': dateFormatter(obj?.valueDate)
          ? dateFormatter(obj?.valueDate)
          : '',
        'TXN No.': obj?.transNo,
        'Account No.': obj?.accountNo,
        'Account Name': obj?.accName,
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
        Balance: amountFormatter(obj?.runningBalance),
        // Balance: amount,
        '': transactionType
      };
    };

    const grandTotal = {
      'TXN Date': '',
      'Clearing Date': '',
      'TXN No.': '',
      'Account No.': '',
      'Account Name': 'Total',
      'Dr. Amount': amountFormatter(Math.abs(totalDr)),
      'Cr. Amount': amountFormatter(Math.abs(totalCr))
    };

    exportToExcel(
      dataArr,
      'Ledger Report',
      setIsLoading,
      transformProperties,
      true,
      grandTotal
    );
  };

  const tableColumns = [
    {
      text: 'Doc. Date',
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
      text: 'Document Type',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    // {
    //   text: 'Account No',
    //   bold: true,
    //   alignment: 'center',
    //   color: '#fff',
    //   fillColor: '#9568ff',
    //   border: [false, false, false, false]
    // },
    // {
    //   text: 'Account Name',
    //   bold: true,
    //   alignment: 'center',
    //   color: '#fff',
    //   fillColor: '#9568ff',
    //   border: [false, false, false, false]
    // },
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
      text: 'Balance',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Currency',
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
      documentNumber,
      SPGL,
      docTypeName,
      transactionAmount,
      runningBalance,
      currency,
      narration
    }) => {
      const { transactionType, amount } = formatTransaction(
        queryParams?.['accTypeId'],
        runningBalance
      );
      return {
        // transactionDate: dateFormatter(transactionDate) || '',
        valueDate: dateFormatter(valueDate) || '',
        documentNumber: documentNumber || '',
        docTypeName: docTypeName || '',
        SPGL: SPGL || '',
        // accountNo: accountNo || '',
        // accName: accName || '',
        drAmount:
          transactionAmount > 0 ? amountFormatter(transactionAmount) : 0,
        crAmount:
          transactionAmount < 0
            ? amountFormatter(Math.abs(transactionAmount))
            : 0,
        runningBalance: amount || '',
        currency: currency || '',
        // runningBalance: amountFormatter(Math.abs(runningBalance)) || '',
        narration: narration || ''
      };
    }
  );

  // console.log(tableRows);

  const tableBody = [
    tableColumns,
    ...tableRows.map((item) => [
      {
        text: item['valueDate'],
        alignment: ''
      },
      {
        text: item['documentNumber'],
        alignment: ''
      },
      {
        text: item['SPGL'],
        alignment: ''
      },
      {
        text: item['docTypeName'],
        alignment: ''
      },
      // {
      //   text: item['accName'],
      //   alignment: ''
      // },
      {
        text: item['drAmount'],
        alignment: 'right'
      },
      {
        text: item['crAmount'],
        alignment: 'right'
      },
      {
        text: `${item['runningBalance']}`,
        // text: `${item['runningBalance']} ${item['transactionType']}`,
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
      {},
      {},
      {}
    ]
  ];

  // console.log(tableBody);

  var docDef = {
    pageSize: 'A4',
    info: {
      title: 'Ledger Report',
      author: 'Samindra Saha',
      subject: '',
      keywords: '',
      creator: 'TechnoNext',
      producer: 'TechnoNext'
    },
    pageOrientation: 'landscape',
    styles: {
      header: {
        fontSize: 14,
        bold: true,
        margin: [5, 10, 5, 10]
      }
    },
    content: [
      {
        fontSize: 8,
        table: {
          widths: [70, 70, '*', '*', '*', 60, 60, 60],
          body: [
            [
              {
                text: 'Customer Ledger Report Details',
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
                text: `Ledger No: ${queryParams?.['accountNumber'] || ''}`,
                alignment: 'left',
                colSpan: 2
              },
              {},
              {
                text: `Customer Name: ${queryParams?.['accountName'] || ''}`,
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
          widths: [50, 70, 100, 70, 70, 70, 70, 40, '*'],
          // heights: [20, 50, 70],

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
    ],
    defaultStyle: {
      font: 'poppins'
    }
  };

  const printPDFprint = (content) => {
    pdfMake.createPdf(content, undefined, undefined, vfs_fonts).print();
  };

  const printPDF = (content, fileName) => {
    // pdfMake.createPdf(content).download(`${fileName + Date.now()}.pdf`);
    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${fileName + Date.now()}.pdf`);
  };

  const actionIcons = [
    {
      icon: <FaList color="white" size={14} />, // Details icon
      handler: (item) => {
        // console.log({ ...item, ...queryParams });
        setTransactionId(item?.transactionId);
        setShow(true);
      },
      bgColor: 'btn-primary',
      tooltip: 'Details',
      isShow: (item) => {
        return true;
        // if (Number(item?.transactionId)) {
        //   return true;
        // }
        // return false;
      }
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
                  // exportPdfAndSaveAsync(reportRef, 'Trail Balance Preview')
                  printPDFprint(docDef, CUST_LEDGER_TXT)
                }
                className={`btn btn-primary shadow sharp me-1`}
                // disabled={isLoading || ledgerDataLoading}
              >
                <BsPrinter className="fs-3" />
              </button>
            </CommonTooltip>

            <CommonTooltip text={'PDF'}>
              <button
                onClick={() =>
                  // exportPdfAndSaveAsync(reportRef, CUST_LEDGER_TXT)
                  printPDF(docDef, CUST_LEDGER_TXT)
                }
                className={`btn btn-success shadow sharp me-1`}
                // disabled={isLoading || ledgerDataLoading}
              >
                <BsFiletypePdf className="fs-3" />
              </button>
            </CommonTooltip>

            <CommonTooltip text={'Excel'}>
              <button
                onClick={handleExportExcel}
                className={`btn btn-info shadow sharp me-1`}
                // disabled={isLoading || ledgerDataLoading}
              >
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
                    Customer Ledger Report Details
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

                <tr className=" ">
                  <td className="p-2 text-start">
                    Ledger No: {queryParams?.['accountNumber']}
                  </td>
                  <td className="p-2 text-center">
                    Customer Name: {queryParams?.['accountName'] || ''}
                  </td>
                  <td className="p-2 text-end">
                    Date Range:{' '}
                    {`${dateFormatter(queryParams?.fromDate) || ''} - ${dateFormatter(queryParams?.toDate) || ''}`}
                  </td>
                </tr>
              </thead>
            </Table>

            <CommonTable
              // isLoading={ledgerDataLoading}
              headings={headingsLedgerReports}
              data={dataArr}
              page={0}
              disablePagination={true}
              size={0}
              checkPermission={true}
              actionIcons={actionIcons}
              isActionSticky>
              {dataArr?.length > 0 && (
                <tr>
                  <td colSpan={5} className="text-end">
                    <strong>Total</strong>
                  </td>
                  <td className="text-end">
                    <strong>{amountFormatter(totalDr)}</strong>
                  </td>
                  <td className="text-end">
                    <strong>{amountFormatter(Math.abs(totalCr))}</strong>
                  </td>
                </tr>
              )}
            </CommonTable>
          </div>
        </div>
      ) : (
        <div className="alert alert-info" role="alert">
          <p className="m-0 text-success text-center fs-5">
            Please filter to view <strong>report</strong> data
          </p>
        </div>
      )}
      {/* {!!transactionId && (
        <TransactionReportModal
          show={show}
          handleClose={handleClose}
          id={transactionId}
          status={'both'}
        />
      )} */}
    </div>
  );
};

export default CustomerLedgerReportPreview;

