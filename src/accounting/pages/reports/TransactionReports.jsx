import React, { useEffect, useState } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
// import TransactionReportFilter from '../../components/reports/TransactionFilter/TransactionReportFilter';
import TransactionReportsTable from '../../components/reports/TransactionReports/TransactionReportsTable';
import useAccUrlPagination from '../../hooks/useAccUrlPagination';
// import { useQuery } from '@tanstack/react-query';
import CommonTooltip from '../../components/common/CommonTooltip';
import { BsChevronDown, BsChevronRight, BsFiletypePdf } from 'react-icons/bs';
import useGET from '../../hooks/use-get.hook';
import { API } from '../../api/endpoints';
import { toast } from 'react-toastify';

import amountFormatter, { parseAmountToNumber } from '../../utils/other-text';
import toWords from '../../utils/numberToWordsBD';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';

import { postingKeyTypesMap } from '../../utils/constants';
import useExcelDownload from '../../hooks/use-download-excel';
import { SiMicrosoftexcel } from 'react-icons/si';

import pdfMake from 'pdfmake/build/pdfmake';
import { vfs_fonts } from '../../utilities/vfs_fonts';
import { createDocDef } from '../../utilities/pdfBaseConfiguration';
import { orderTransactionDataWithSorting } from '../ota-integration/VoucherTypeParticularMapCreate';
import { getFormattedFileName } from '../../utils/commonFunc';
import TransactionReportFilter_Latest from '../../components/reports/TransactionFilter/TransactionReportFilter_Latest';
import DataTable from '../../components/common/DataTable/DataTable';
import { sampleData as TreeData } from '../../components/common/DataTable/sampleData';
import MyTable from '../../components/common/DataTable/MyTable';
import { FaEye } from 'react-icons/fa';
import {
  dateFormatter,
  getCurrentDate
} from '../../utilities/acc_dateFormatter';
import General from './Details/General';

function generateTransactionMasterDetailsReport(data, showInSinglePage) {
  function totalDrCrAmountInWords(totalDrCrAmount) {
    if (totalDrCrAmount) {
      const amountToNumber = parseAmountToNumber(totalDrCrAmount);
      return toWords?.convert(amountToNumber);
    }
    return '';
  }

  const documentDefinition = createDocDef(
    {
      pageOrientation: 'landscape',
      styles: {
        title: {
          fontSize: 14,
          bold: true,
          alignment: 'center',
          margin: [2, 8]
        },
        tableData: {
          bold: false
        },
        // header: {
        //   fontSize: 9,
        //   bold: true,
        //   alignment: 'center'
        // },
        number: {
          alignment: 'right'
        }
      },
      content: [
        data?.map((master, index) => {
          const titleContent = {
            margin: [0, 20],
            table: {
              widths: ['*', '*', '*', '*', '*', '*', '*'],
              body: [
                [
                  {
                    text: 'Transaction Details',
                    style: 'title',
                    colSpan: 7
                  },
                  {},
                  {},
                  {},
                  {},
                  {},
                  {}
                ],
                [
                  {
                    text: `Document No: ${master?.documentNumber || ''} `,
                    alignment: 'left',
                    colSpan: 3
                  },
                  {},
                  {},
                  {
                    text: `Document Date: ${dateFormatter(master?.transDate) || ''} `,
                    alignment: 'right',
                    colSpan: 4
                  },
                  {},
                  {},
                  {}
                ],
                [
                  {
                    text: `Document Type: ${master?.voucherCategoryName || ''} `,
                    alignment: 'left',
                    colSpan: 3
                  },
                  {},
                  {},
                  {
                    text: `Posting Status: ${master?.postingStatus ? ' Posted' : ' Unposted'}`,
                    alignment: 'right',
                    colSpan: 4
                  },
                  {},
                  {},
                  {}
                ]
              ]
            },
            layout: {
              hLineColor: function (i, node) {
                return i === 0 || i === node.table.body.length
                  ? 'black'
                  : 'gray';
              },
              vLineColor: function (i, node) {
                return i === 0 || i === node.table.widths.length
                  ? 'black'
                  : 'gray';
              }
            }
          };

          // calculate table content body
          const transformedData = orderTransactionDataWithSorting(
            master?.moduleWiseTransactionResponseDetailsDto
          )?.map((item) => ({
            postingKey: {
              text: item?.postingKeyName ?? '',
              style: 'tableData'
            },
            accNo: {
              text: item?.chartOfAccountNo ?? '',
              // postingKeyTypesMap?.get(item?.postingKeyType) === 'Bank' ||
              // postingKeyTypesMap?.get(item?.postingKeyType) === 'Gateway'
              //   ? item?.bankAccountNo
              //   : postingKeyTypesMap?.get(item?.postingKeyType) === 'Customer'
              //     ? item?.customerCode
              //     : postingKeyTypesMap?.get(item?.postingKeyType) === 'Vendor'
              //       ? item?.supplierCode
              //       : postingKeyTypesMap?.get(item?.postingKeyType) === 'GL'
              //         ? item?.chartOfAccountNo
              //         : '',
              style: 'tableData'
            },
            accName: {
              text: item?.chartofAccountName ?? '',
              // postingKeyTypesMap?.get(item?.postingKeyType) === 'Bank' ||
              // postingKeyTypesMap?.get(item?.postingKeyType) === 'Gateway'
              //   ? item?.bankAccountName
              //   : postingKeyTypesMap?.get(item?.postingKeyType) === 'Customer'
              //     ? item?.customerName
              //     : postingKeyTypesMap?.get(item?.postingKeyType) === 'Vendor'
              //       ? item?.supplierName
              //       : postingKeyTypesMap?.get(item?.postingKeyType) === 'GL'
              //         ? item?.chartofAccountName
              //         : '',
              style: 'tableData'
            },
            spgl: {
              // text: item?.indicator ? `${item?.indicator}` : '',
              text: `${
                postingKeyTypesMap?.get(item?.postingKeyType) === 'Bank' ||
                postingKeyTypesMap?.get(item?.postingKeyType) === 'Gateway'
                  ? item?.bankAccountName
                  : postingKeyTypesMap?.get(item?.postingKeyType) === 'Customer'
                    ? item?.customerName
                    : postingKeyTypesMap?.get(item?.postingKeyType) === 'Vendor'
                      ? item?.supplierName
                      : postingKeyTypesMap?.get(item?.postingKeyType) === 'GL'
                        ? item?.chartofAccountName
                        : ''
              } (${
                postingKeyTypesMap?.get(item?.postingKeyType) === 'Bank' ||
                postingKeyTypesMap?.get(item?.postingKeyType) === 'Gateway'
                  ? item?.bankAccountNo
                  : postingKeyTypesMap?.get(item?.postingKeyType) === 'Customer'
                    ? item?.customerCode
                    : postingKeyTypesMap?.get(item?.postingKeyType) === 'Vendor'
                      ? item?.supplierCode
                      : postingKeyTypesMap?.get(item?.postingKeyType) === 'GL'
                        ? item?.chartOfAccountNo
                        : ''
              })`,
              style: 'tableData'
            },
            drAmount: {
              text:
                item?.drCrAmount > 0 ? amountFormatter(item?.drCrAmount) : 0,
              style: 'number'
            },
            crAmount: {
              text:
                item?.drCrAmount < 0 ? amountFormatter(-item?.drCrAmount) : 0,
              style: 'number'
            },
            accountParticular: item?.accountParticular
          }));

          const tableBody = transformedData?.map((obj) => Object.values(obj));

          const mainContent = {
            table: {
              widths: [80, 60, 80, 100, 65, 65, '*'],
              headerRows: 1,
              body: [
                [
                  {
                    text: 'Posting Key',
                    bold: true,
                    alignment: 'center',
                    color: '#fff',
                    fillColor: '#9568ff',
                    border: [false, false, false, false]
                  },
                  {
                    text: 'Account Number',
                    bold: true,
                    alignment: 'center',
                    color: '#fff',
                    fillColor: '#9568ff',
                    border: [false, false, false, false]
                  },
                  {
                    text: 'Account Name',
                    bold: true,
                    alignment: 'center',
                    color: '#fff',
                    fillColor: '#9568ff',
                    border: [false, false, false, false]
                  },
                  {
                    text: 'S / C / B',
                    bold: true,
                    alignment: 'center',
                    color: '#fff',
                    fillColor: '#9568ff',
                    border: [false, false, false, false]
                  },
                  {
                    text: 'Dr. Amount (Tk)',
                    bold: true,
                    alignment: 'center',
                    color: '#fff',
                    fillColor: '#9568ff',
                    border: [false, false, false, false]
                  },
                  {
                    text: 'Cr. Amount (Tk)',
                    bold: true,
                    alignment: 'center',
                    color: '#fff',
                    fillColor: '#9568ff',
                    border: [false, false, false, false]
                  },
                  {
                    text: 'Remarks/Note',
                    bold: true,
                    alignment: 'center',
                    color: '#fff',
                    fillColor: '#9568ff',
                    border: [false, false, false, false]
                  }
                ],
                ...tableBody,
                [
                  { text: 'Total Amount: ', style: 'number', colSpan: 4 },
                  {},
                  {},
                  {},
                  {
                    text: amountFormatter(master?.total) ?? '',
                    style: 'number'
                  },
                  {
                    text: amountFormatter(master?.total) ?? '',
                    style: 'number'
                  },
                  {}
                ]
              ],
              lineWidth: 0.2,
              lineHeight: 0.2
            },
            layout: {
              hLineColor: 'gray',
              vLineColor: 'gray'
            }
          };

          const footerContent = {
            margin: [0, 20, 0, 0],
            table: {
              widths: ['*', '*', '*', '*', '*', '*'],
              body: [
                [
                  {
                    text: `${totalDrCrAmountInWords(master?.total)}`,
                    colSpan: 6,
                    alignment: 'center',
                    bold: true
                  },
                  {},
                  {},
                  {},
                  {},
                  {}
                ],
                [
                  {
                    text: `Narration: ${master?.genParticular ?? ''}`,
                    colSpan: 6
                  },
                  {},
                  {},
                  {},
                  {},
                  {}
                ],
                [
                  {
                    text: `Entry User: ${master?.entryBy ?? ''}`,
                    colSpan: 3
                  },
                  {},
                  {},
                  {
                    text: `Posting User: ${master?.postingBy ?? ''}`,
                    colSpan: 3
                  },
                  {},
                  {}
                ],
                [
                  {
                    text: `Entry Date: ${master?.entryDate ? dateFormatter(master?.entryDate) : ''}`,
                    colSpan: 3
                  },
                  {},
                  {},
                  {
                    text: `Posting Date: ${master?.postedDate ? dateFormatter(master?.postedDate) : ''}`,
                    colSpan: 3
                  },
                  {},
                  {}
                ]
                // [
                //   `Posting Status: ${postingStatus ? 'Posted' : 'Unposted'}`,
                //   `Entry User: ${entryBy}`,
                //   `Posting User: ${postingBy ?? ''}`
                // ],
                // [
                //   `Print Date: ${dateFormatter(new Date())}`,
                //   `Entry Date : ${dateFormatter(entryDate)}`,
                //   `Posting Date : ${dateFormatter(postedDate)}`
                // ]
              ]
            },
            layout: {
              hLineColor: 'gray',
              vLineColor: 'gray'
            },
            pageBreak:
              showInSinglePage === 'yes'
                ? data?.length === index + 1
                  ? 'avoid'
                  : 'after'
                : 'avoid'
          };

          return [titleContent, mainContent, footerContent];
        })
      ]
    },
    `Transaction Report`
  );

  pdfMake
    .createPdf(documentDefinition, undefined, undefined, vfs_fonts)
    .download(`${getFormattedFileName('Transaction Master Details Report')}`);

  // pdfMake.createPdf(documentDefinition, undefined, undefined, vfs_fonts)
  // .download(`Transaction Master Details Report`);
}

const TransactionReports = () => {
  const { REPORT_TITLE_TXT, TRANSACTION_TXT } = BREADCRUMB_TEXT.report;
  const [query, setQuery] = useState(
    `PostingStatus=both&FromDate=${getCurrentDate()}&ToDate=${getCurrentDate()}&PostingType=both`
    // `PostingStatus=both&FromDate=${getLastWeekDate()}&ToDate=${getCurrentDate()}&PostingType=both`
    // `&DateFilter=vd`
  );
  const [showInSinglePage, setShowInSinglePage] = useState('yes');
  const [isTransactionReportEnabled, setIsTransactionReportEnabled] =
    useState(true);
  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();

  const [transactionId, setTransactionId] = useState('');
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  function mapQueryStringToFormData(queryString) {
    const params = new URLSearchParams(queryString);

    let formData = {
      isPosted: null,
      voucherCategoryIds: [],
      transactionNo: null,
      moduleWiseTransactionId: null,
      financialyearId: null,
      userId: null,
      fromDate: null,
      toDate: null,
      postingStatus: null,
      bookingCode: null,
      referenceCode: null,
      paymentGatewayTrackingId: null,
      dataSource: null
    };

    params.forEach((value, key) => {
      if (key === 'voucherCategoryIds') {
        formData.voucherCategoryIds.push(Number(value));
      } else if (
        key === 'userId' ||
        // key === 'transactionNo' ||
        key === 'moduleWiseTransactionId' ||
        key === 'financialyearId' ||
        key === 'dataSource'
      ) {
        formData[key] = Number(value);
      } else if (
        key.toLowerCase() === 'isposted' ||
        key.toLowerCase() === 'postingstatus'
      ) {
        formData.isPosted =
          value === 'both' ? null : value.toLowerCase() === 'true';
      } else if (key.toLowerCase() === 'fromdate') {
        formData.fromDate = value;
      } else if (key.toLowerCase() === 'todate') {
        formData.toDate = value;
      } else {
        formData[key] = value;
      }
    });

    return formData;
  }

  const handleAccordion0Toggle = () => {
    setIsAccordion0Open(!isAccordion0Open);
  };

  const handleAccordion1Toggle = () => {
    setIsAccordion1Open(!isAccordion1Open);
  };

  const handleSetQuery = (newQuery) => {
    setQuery(newQuery);
  };

  // const handleSetIsTransactionReportEnabled = (newState) => {
  //   setIsTransactionReportEnabled(newState);
  // };

  const { page, size, setPage, setSize, rollbackPageByRecords } =
    useAccUrlPagination();

  const handleExport = () => {
    const fileName = 'Transaction Report';
    downloadExcel(
      API.TransactionReport,
      { ...mapQueryStringToFormData(query), pageNumber: page, pageSize: size },
      fileName
    );
  };

  // getting summary table data
  const {
    data: transactionReportsData = {},
    isLoading: transactionReportsLoading,
    isSuccess
  } = useGET(
    `${API.ModuleWiseTransactionReport}?PageNumber=${page}&PageSize=${size}&${query}`
  );

  // get transaction data
  const { data, isLoading: transactionDataLoading } = useGET(
    `${API.GetTransactionReport}?${query}`,
    { pageNumber: page, pageSize: size },
    isTransactionReportEnabled
  );

  const recordLength = data?.data?.data?.length ?? 0;

  useEffect(() => {
    rollbackPageByRecords(transactionReportsData?.data?.totalRecords);
  }, [isSuccess]);

  // const {
  //   isLoading: transactionReportsLoading,
  //   data: transactionReportsData = {}
  // } = useQuery(
  //   [
  //     `/api/Report/TransactionSummary?PageNumber=${page}&PageSize=${size}&${query}`,
  //     query
  //   ],

  //   {
  //     cacheTime: 0,
  //     onSuccess: ({ data = {} }) => {
  //       rollbackPageByRecords(data?.totalRecords);
  //     }
  //   }
  // );

  useEffect(() => {
    if (isTransactionReportEnabled) {
      setIsAccordion0Open(false);
      setIsAccordion1Open(true);
    }
  }, [isTransactionReportEnabled]);

  const transactionColumns = [
    {
      id: 'sl',
      header: 'SL',
      size: 50,
      enableSorting: false,
      enableGlobalFilter: false,
      cell: ({ row }) => row.index + 1 + size * (page - 1)
    },
    {
      header: 'Document Number',
      accessorKey: 'documentNumber',
      filterFn: 'customFilter'
    },
    {
      header: 'Document Type',
      accessorKey: 'voucherCategoryName'
    },
    {
      header: 'Particular',
      accessorKey: 'accName',
      cell: ({ getValue, row }) => `${getValue()} (${row?.original?.accountNo})`
    },
    // {
    //   header: 'Narration',
    //   accessorKey: 'genParticular',
    //   enableSorting: true,
    //   cell: ({ getValue }) => {
    //     const value = getValue();
    //     const targetRef = useRef(null);

    //     return (
    //       <>
    //         {value?.length > 30 ? (
    //           <div
    //             ref={targetRef}
    //             className={`${st['change-opacity']}`}
    //             onMouseEnter={() =>
    //               setTooltip({
    //                 content: value,
    //                 target: targetRef,
    //                 visible: true
    //               })
    //             }
    //             onMouseLeave={() =>
    //               setTooltip({ ...tooltip, visible: false })
    //             }>
    //             {value?.substring(0, 30) + '. . .'}
    //           </div>
    //         ) : (
    //           value
    //         )}
    //       </>
    //     );
    //   }
    // },
    {
      header: 'Booking Code',
      accessorKey: 'bookingCode'
    },
    {
      header: 'Reference Code',
      accessorKey: 'referenceCode'
    },
    // {
    //   header: 'Gateway Tracking ID',
    //   accessorKey: 'paymentGatewayTrackingId',
    //   enableSorting: true
    // },
    {
      header: 'Entry Date',
      accessorKey: 'entryDate',
      cell: ({ getValue }) => <>{dateFormatter(getValue())}</>,
      filterFn: 'dateFilter',
      size: 100
    },
    {
      header: 'Posting Date',
      accessorKey: 'postedDate',
      cell: ({ getValue }) => <>{dateFormatter(getValue())}</>,
      filterFn: 'dateFilter',
      size: 100
    },
    {
      header: 'Document Date',
      accessorKey: 'transDate',
      cell: ({ getValue }) => <>{dateFormatter(getValue())}</>,
      filterFn: 'dateFilter',
      size: 120
    },
    // {
    //   header: 'TXN No',
    //   accessorKey: 'transactionNo',
    //   enableSorting: true
    // },
    {
      header: 'Transaction Amount',
      id: 'debitAmount',
      accessorKey: 'total',
      cell: ({ getValue }) => amountFormatter(getValue() || ''),
      enableSorting: false,
      meta: {
        align: 'right'
      }
    },
    // {
    //   header: 'Credit Amount',
    //   id: 'creditAmount',
    //   accessorKey: 'total',
    //   cell: ({ getValue }) => amountFormatter(getValue() || ''),
    //   enableSorting: false,
    //   meta: {
    //     className: 'text-end'
    //   }
    // },
    {
      header: 'Data Source',
      accessorKey: 'dataSourceName',
      size: 80
    }
  ];

  return (
    <>
      <PageTitle
        activeMenu={TRANSACTION_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={TRANSACTION_TXT}
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion0Open ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader onClick={handleAccordion0Toggle}>
                  <span className="fs-5 fw-bold">
                    Transaction Report Filters
                  </span>
                </AccordionHeader>
                <AccordionBody>
                  {/* <TransactionReportFilter
                    setQuery={handleSetQuery}
                    isEnabled={handleSetIsTransactionReportEnabled}
                  />{' '} */}
                  <TransactionReportFilter_Latest
                    getSearchValues={handleSetQuery}
                  />
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion1Open ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader onClick={handleAccordion1Toggle}>
                  <span className="fs-5 fw-bold">Transaction Report</span>
                </AccordionHeader>
                <AccordionBody>
                  <div className="w-[90%] d-flex justify-content-end gap-2 mb-3">
                    <CommonTooltip text={'Excel'}>
                      <button
                        onClick={handleExport}
                        className={`btn btn-info shadow sharp me-1`}
                        disabled={excelLoading}>
                        <SiMicrosoftexcel className="fs-3" />
                      </button>
                    </CommonTooltip>

                    <CommonTooltip text={'All'}>
                      <button
                        onClick={
                          () => {
                            // if (recordLength > 100) {
                            //   toast.info(
                            //     `Maximum 100 records printable, found ${recordLength}`
                            //   );
                            //   return;
                            // }
                            generateTransactionMasterDetailsReport(
                              data?.data?.data,
                              showInSinglePage
                            );
                          }
                          // printPDF(docDef, LEDGER_TXT)
                        }
                        className={`btn btn-success shadow sharp me-1`}
                        disabled={!recordLength > 0}>
                        <BsFiletypePdf className="fs-3" />
                      </button>
                    </CommonTooltip>

                    <select
                      className="form-select"
                      style={{ maxWidth: '230px' }}
                      id="is-all-content-in-single-page"
                      name="is-all-content-in-single-page"
                      onChange={(e) => setShowInSinglePage(e?.target?.value)}
                      value={showInSinglePage}
                      disabled={!recordLength > 0}>
                      <option value={'yes'}>One report per page</option>
                      <option value={'no'}>Multiple report per page</option>
                    </select>
                  </div>

                  {/* <div className="card">
                    <TransactionReportsTable
                      data={transactionReportsData?.data}
                      dataLoading={transactionReportsLoading}
                      page={page}
                      setPage={setPage}
                      size={size}
                      setSize={setSize}
                    />
                  </div> */}

                  <div className="card">
                    <DataTable
                      columns={transactionColumns}
                      data={transactionReportsData?.data?.data ?? []}
                      page={page}
                      size={size}
                      setPage={setPage}
                      setSize={setSize}
                      totalPages={transactionReportsData?.data?.totalPages}
                      footerRows={[
                        {
                          sl: '',
                          documentNumber: '',
                          voucherCategoryName: '',
                          accName: '',
                          bookingCode: '',
                          referenceCode: '',
                          entryDate: '',
                          postedDate: '',
                          transDate: 'Sub Total:',
                          debitAmount:
                            amountFormatter(
                              transactionReportsData?.data?.subTotal
                            ) ?? '',
                          dataSourceName: ''
                        },
                        {
                          sl: '',
                          documentNumber: '',
                          voucherCategoryName: '',
                          accName: '',
                          bookingCode: '',
                          referenceCode: '',
                          entryDate: '',
                          postedDate: '',
                          transDate: 'Grand Total:',
                          debitAmount:
                            amountFormatter(
                              transactionReportsData?.data?.grandTotal
                            ) ?? '',
                          dataSourceName: ''
                        }
                      ]}
                      actionIcons={[
                        {
                          icon: <FaEye color="white" size={16} />,
                          handler: (item) => {
                            setTransactionId(item?.id);
                            handleShow();
                          },
                          isShow: () => true,
                          bgColor: 'btn-primary',
                          tooltip: 'View'
                        }
                      ]}
                      isHeaderSticky={true}
                      isFooterSticky={true}
                    />

                    {/* <DataTable
                        data={TreeData}
                        columns={flatColumnsWithCustomFooter}
                        actionIcons={tableActionIcons}
                        isTree={true}
                        isHeaderSticky={true}
                        isFooterSticky={true}
                        childrenKey={'chartOfAccountTrees'}
                        footerRows={footerRows}
                        maxHeight={'500px'}
                        highlightRow={'11501009'}
                        highlightKey="accountNo"
                      /> */}
                    {/* <DataTable
                        data={TreeData}
                        columns={flatColumns}
                        // columns={treeMultiLevelColumn}
                        isTree={true}
                        isHeaderSticky={true}
                        childrenKey={'chartOfAccountTrees'}
                      /> */}
                    {/* <DataTable
                        data={defaultData}
                        columns={defaultColumns}
                        maxHeight="300px"
                      /> */}
                  </div>

                  {!!transactionId && (
                    <General
                      show={show}
                      handleClose={handleClose}
                      id={transactionId}
                      status={'both'}
                    />
                  )}
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
    </>
  );
};

const tableActionIcons = [
  {
    icon: <FaEye color="white" size={16} />,
    handler: (item) => {
      console.log(item);
    },
    bgColor: 'btn-primary',
    tooltip: 'View',
    isShow: (item) => {
      return item?.original?.isParent?.toLowerCase() === 'c';
    }
  },
  {
    icon: <BsFiletypePdf color="white" size={14} />,
    handler: (item) => {
      console.log(item);
    },
    bgColor: 'btn-primary',
    tooltip: 'PDF'
  }
];

const defaultData = [
  {
    id: 1,
    firstName: 'Hello Mir Abdullah',
    lastName: 'Hello Mir Abdullah LastName',
    age: 24,
    visits: 100,
    status: 'In Relationship',
    progress: 50
  },
  {
    id: 2,
    firstName: 'tandy',
    lastName: 'miller',
    age: 40,
    visits: 40,
    status: 'Single',
    progress: 80
  },
  {
    id: 3,
    firstName: 'joe',
    lastName: 'dirte',
    age: 45,
    visits: 20,
    status: 'Complicated',
    progress: 10
  },
  {
    id: 4,
    firstName: 'tanner',
    lastName: 'linsley',
    age: 24,
    visits: 100,
    status: 'In Relationship',
    progress: 50
  },
  {
    id: 5,
    firstName: 'tandy',
    lastName: 'miller',
    age: 40,
    visits: 40,
    status: 'Single',
    progress: 80
  },
  {
    id: 6,
    firstName: 'joe',
    lastName: 'dirte',
    age: 45,
    visits: 20,
    status: 'Complicated',
    progress: 10
  },
  {
    id: 7,
    firstName: 'tanner',
    lastName: 'linsley',
    age: 24,
    visits: 100,
    status: 'In Relationship',
    progress: 50
  },
  {
    id: 8,
    firstName: 'tandy',
    lastName: 'miller',
    age: 40,
    visits: 40,
    status: 'Single',
    progress: 80
  },
  {
    id: 9,
    firstName: 'joe',
    lastName: 'dirte',
    age: 45,
    visits: 20,
    status: 'Complicated',
    progress: 10
  },
  {
    id: 10,
    firstName: 'tanner',
    lastName: 'linsley',
    age: 24,
    visits: 100,
    status: 'In Relationship',
    progress: 50
  },
  {
    id: 11,
    firstName: 'tandy',
    lastName: 'miller',
    age: 40,
    visits: 40,
    status: 'Single',
    progress: 80
  },
  {
    id: 12,
    firstName: 'joe',
    lastName: 'dirte',
    age: 45,
    visits: 20,
    status: 'Complicated',
    progress: 10
  },
  {
    id: 13,
    firstName: 'tanner',
    lastName: 'linsley',
    age: 24,
    visits: 100,
    status: 'In Relationship',
    progress: 50
  },
  {
    id: 14,
    firstName: 'tandy',
    lastName: 'miller',
    age: 40,
    visits: 40,
    status: 'Single',
    progress: 80
  },
  {
    id: 16,
    firstName: 'joe',
    lastName: 'dirte',
    age: 45,
    visits: 20,
    status: 'Complicated',
    progress: 10
  },
  {
    id: 16,
    firstName: 'Samindra',
    lastName: 'saha',
    age: 145,
    visits: 11,
    status: 'Complicated',
    progress: 75
  }
];

const defaultColumns = [
  {
    header: 'Name',
    footer: (props) => props.column.id,
    meta: { disableHeaderGroupRendering: false }, //-> for sticky header do not use disableHeaderGroupRendering: false always use true
    columns: [
      {
        id: 'sl',
        header: 'SL',
        size: 50,
        enableSorting: false,
        enableGlobalFilter: false,
        cell: ({ row }) => row.index + 1
      },
      {
        accessorKey: 'firstName',
        header: () => null,
        cell: (info) => info.getValue(),
        footer: (props) => props.column.id
      },
      {
        accessorFn: (row) => row.lastName,
        id: 'lastName',
        cell: (info) => info.getValue(),
        header: () => <span>Last Name</span>,
        footer: (props) => props.column.id
      }
    ]
  },
  {
    header: 'Info',
    footer: (props) => props.column.id,
    meta: { disableHeaderGroupRendering: true },
    columns: [
      {
        accessorKey: 'age',
        header: () => 'Age',
        footer: (props) => props.column.id,
        cell: (info) => (
          <div style={{ textAlign: 'right' }}>{info.getValue()}</div> // amount on the right
        )
      },
      {
        header: 'More Info',
        columns: [
          {
            accessorKey: 'visits',
            header: 'Visits',
            footer: (props) => props.column.id,
            meta: { align: 'center' } // text center
          },
          {
            accessorKey: 'status',
            header: 'Current Relationship Status', // multiline header,
            maxSize: 600,
            minSize: 100,
            // header: () => (
            //   <>
            //     Current Relationship
            //     <br />
            //     Status
            //   </>
            // ),
            footer: (props) => props.column.id
          },
          {
            accessorKey: 'progress',
            header: 'Profile Progress',
            footer: (props) => props.column.id,
            meta: { align: 'right' } // text right
          }
        ]
      }
    ]
  }
];

const expandableColumns_backup = [
  {
    header: 'Chart of Account Information',
    footer: (props) => props.column.id,
    columns: [
      {
        id: 'sl',
        header: 'SL',
        size: 50 //<- important to initially load reduced size
      },
      {
        accessorKey: 'accountNo',
        header: 'Acc No',
        // cell: ({ row, getValue }) => (
        //   <div
        //     style={{
        //       // Since rows are flattened by default,
        //       // we can use the row.depth property
        //       // and paddingLeft to visually indicate the depth
        //       // of the row
        //       paddingLeft: `${row.depth * 0.5}rem`
        //     }}>
        //     {getValue()}
        //   </div>
        // ),
        footer: (props) => props.column.id
      },
      {
        accessorFn: (row) => row.accName,
        id: 'accName',
        cell: (info) => info.getValue(),
        header: () => <span>Account Name</span>,
        footer: (props) => props.column.id,
        size: 300
      }
    ]
  },
  {
    header: 'Details Information',
    footer: (props) => props.column.id,
    columns: [
      {
        accessorKey: 'accTypeName',
        header: () => 'Type',
        meta: { align: 'center' },
        footer: (props) => props.column.id
      },
      {
        header: 'More Info',
        columns: [
          {
            accessorKey: 'isParent',
            header: () => <span>Parent</span>,
            size: 70,
            footer: (props) => props.column.id
          },
          {
            accessorKey: 'currentBalance',
            header: 'Balance',
            meta: { align: 'right' },
            footer: (props) => props.column.id
          },
          {
            accessorKey: 'currencyCode',
            header: 'Currency',
            size: 90,
            footer: (props) => props.column.id
          }
        ]
      }
    ]
  }
];

const treeMultiLevelColumn = [
  {
    header: 'Chart of Account Information',
    footer: (props) => props.column.id,
    columns: [
      {
        id: 'sl',
        header: 'SL',
        size: 50,
        enableSorting: false,
        enableGlobalFilter: false,
        enableColumnFilter: false
      },
      {
        accessorKey: 'accountNo',
        header: 'Acc No',
        footer: (props) => props.column.id,
        filterFn: 'customFilter'
      },
      {
        accessorFn: (row) => row.accName,
        id: 'accName',
        cell: (info) => info.getValue(),
        header: () => <span>Account Name</span>,
        footer: (props) => props.column.id,
        size: 300,
        filterFn: 'customFilter'
      },
      {
        header: 'More Info',
        columns: [
          {
            accessorKey: 'isParent',
            header: () => <span>Parent</span>,
            size: 70,
            footer: (props) => props.column.id,
            enableSorting: false,
            enableGlobalFilter: false,
            enableColumnFilter: false
          },
          {
            accessorKey: 'currentBalance',
            header: 'Balance',
            meta: { align: 'right' },
            footer: (props) => props.column.id,
            filterFn: 'customFilter'
          },
          {
            accessorKey: 'currencyCode',
            header: 'Currency',
            size: 90,
            footer: (props) => props.column.id,
            enableSorting: false,
            enableGlobalFilter: true,
            enableColumnFilter: false
          }
        ]
      }
    ]
  },
  {
    header: 'Other Info',
    footer: (props) => props.column.id,
    columns: [
      {
        accessorKey: 'accTypeName',
        header: () => 'Type',
        meta: { align: 'center' },
        footer: (props) => props.column.id,
        enableSorting: true,
        enableGlobalFilter: true,
        enableColumnFilter: false
      }
    ]
  }
];

const flatColumns = [
  {
    id: 'sl',
    header: 'SL',
    size: 50,
    enableSorting: false,
    enableGlobalFilter: false,
    enableColumnFilter: false
  },
  {
    accessorKey: 'accountNo',
    header: 'Acc No',
    // footer: (props) => props.column.id,
    // filterFn: 'includesString'
    filterFn: 'customFilter'
  },
  {
    accessorFn: (row) => row.accName,
    id: 'accName',
    cell: (info) => info.getValue(),
    header: () => <span>Account Name</span>,
    footer: (props) => <span> Sub Total: </span>,
    size: 300,
    // filterFn: 'includesString'
    filterFn: 'customFilter'
  },
  // {
  //   accessorKey: 'isParent',
  //   header: () => <span>Parent</span>,
  //   size: 70,
  //   // footer: (props) => props.column.id,
  //   enableSorting: false,
  //   enableGlobalFilter: false,
  //   enableColumnFilter: false
  // },
  {
    accessorKey: 'currentBalance',
    header: 'Balance',
    meta: { align: 'right' },
    footer: (props) => <span> 100 </span>,
    filterFn: 'customFilter'
    // enableGlobalFilter: false,
    // enableColumnFilter: false
  },
  {
    accessorKey: 'currencyCode',
    header: 'Currency',
    size: 90,
    // footer: (props) => props.column.id,
    enableSorting: false
    // filterFn: 'includesString',
  },
  {
    accessorKey: 'accTypeName',
    header: () => 'Type',
    meta: { align: 'center' },
    // footer: (props) => props.column.id,
    filterFn: 'includesString'
  }
];

const flatColumnsWithCustomFooter = [
  {
    id: 'sl',
    header: 'SL',
    size: 50,
    enableSorting: false,
    enableGlobalFilter: false,
    enableColumnFilter: false
  },
  {
    accessorKey: 'accountNo',
    header: 'Acc No',
    filterFn: 'customFilter'
  },
  {
    accessorFn: (row) => row.accName,
    id: 'accName',
    cell: (info) => info.getValue(),
    header: () => <span>Account Name</span>,
    size: 300,
    filterFn: 'customFilter'
  },
  // {
  //   accessorKey: 'isParent',
  //   header: () => <span>Parent</span>,
  //   size: 70,
  //   // footer: (props) => props.column.id,
  //   enableSorting: false,
  //   enableGlobalFilter: false,
  //   enableColumnFilter: false
  // },
  {
    accessorKey: 'currentBalance',
    header: 'Balance',
    meta: { align: 'right' },
    filterFn: 'customFilter'
  },
  {
    accessorKey: 'currencyCode',
    header: 'Currency',
    size: 90,
    enableSorting: false,
    enableColumnFilter: false
  },
  {
    accessorKey: 'accTypeName',
    header: () => 'Type',
    meta: { align: 'center' },
    enableColumnFilter: false
  }
];

const footerRows = [
  {
    accountNo: '',
    accName: 'Sub Total: ',
    currentBalance: '15,124.25',
    currencyCode: '',
    accTypeName: '',
    alignment: 'right'
  },
  {
    accountNo: '',
    accName: 'Grand Total: ',
    currentBalance: '25,124.25',
    currencyCode: '',
    accTypeName: '',
    alignment: 'right'
  }
];
export default TransactionReports;

