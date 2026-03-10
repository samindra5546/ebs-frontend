import React, { useEffect, useState } from 'react';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import useAccUrlPagination from '../../../hooks/useAccUrlPagination';

import CommonTooltip from '../../../components/common/CommonTooltip';
import { BsFiletypePdf } from 'react-icons/bs';
import useGET from '../../../hooks/use-get.hook';
import { API } from '../../../api/endpoints';

import amountFormatter, {
  parseAmountToNumber
} from '../../../utils/other-text';
import toWords from '../../../utils/numberToWordsBD';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import { postingKeyTypesMap } from '../../../utils/constants';
import useExcelDownload from '../../../hooks/use-download-excel';
import { SiMicrosoftexcel } from 'react-icons/si';
import { createDocDef } from '../../../utilities/pdfBaseConfiguration';
import { orderTransactionDataWithSorting } from '../../ota-integration/VoucherTypeParticularMapCreate';
import { getFormattedFileName } from '../../../utils/commonFunc';
import TransactionReportFilter_Latest from './TransactionReportFilter_Latest';
import DataTable from '../../../components/common/DataTable/DataTable';
import { FaEye } from 'react-icons/fa';
import {
  dateFormatter,
  getCurrentDate
} from '../../../utilities/acc_dateFormatter';
import General from '../Details/General';
import AccPageTitle from '../../../components/common/AccPageTitle';

import pdfMake from 'pdfmake/build/pdfmake';
import { vfs_fonts } from '../../../utilities/vfs_fonts';
import Swal from 'sweetalert2';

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
                    text: `Voucher No: ${master?.documentNumber || ''} `,
                    alignment: 'left',
                    colSpan: 3
                  },
                  {},
                  {},
                  {
                    text: `Voucher Date: ${dateFormatter(master?.transDate) || ''} `,
                    alignment: 'right',
                    colSpan: 4
                  },
                  {},
                  {},
                  {}
                ],
                [
                  {
                    text: `Voucher Type: ${master?.voucherCategoryName || ''} `,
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
          )?.map((item) => {
            const combinedAccName = [
              item?.chartofAccountName,
              item?.departmentSetupName,
              item?.airportName,
              item?.posName

              // item?.profitCenterName,
              // item?.businessCenterName,
              // item?.financialCenterName
            ]
              .filter(Boolean)
              .join('  ->  ');

            return {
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
                text: combinedAccName ?? '',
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
                    : postingKeyTypesMap?.get(item?.postingKeyType) ===
                        'Customer'
                      ? item?.customerName
                      : postingKeyTypesMap?.get(item?.postingKeyType) ===
                          'Vendor'
                        ? item?.supplierName
                        : postingKeyTypesMap?.get(item?.postingKeyType) === 'GL'
                          ? item?.chartofAccountName
                          : ''
                } (${
                  postingKeyTypesMap?.get(item?.postingKeyType) === 'Bank' ||
                  postingKeyTypesMap?.get(item?.postingKeyType) === 'Gateway'
                    ? item?.bankAccountNo
                    : postingKeyTypesMap?.get(item?.postingKeyType) ===
                        'Customer'
                      ? item?.customerCode
                      : postingKeyTypesMap?.get(item?.postingKeyType) ===
                          'Vendor'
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
            };
          });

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
                    fillColor: '#144BAB',
                    border: [false, false, false, false]
                  },
                  {
                    text: 'Account Number',
                    bold: true,
                    alignment: 'center',
                    color: '#fff',
                    fillColor: '#144BAB',
                    border: [false, false, false, false]
                  },
                  {
                    text: 'Account Name',
                    bold: true,
                    alignment: 'center',
                    color: '#fff',
                    fillColor: '#144BAB',
                    border: [false, false, false, false]
                  },
                  {
                    text: 'S / C / B',
                    bold: true,
                    alignment: 'center',
                    color: '#fff',
                    fillColor: '#144BAB',
                    border: [false, false, false, false]
                  },
                  {
                    text: 'Dr. Amount (Tk)',
                    bold: true,
                    alignment: 'center',
                    color: '#fff',
                    fillColor: '#144BAB',
                    border: [false, false, false, false]
                  },
                  {
                    text: 'Cr. Amount (Tk)',
                    bold: true,
                    alignment: 'center',
                    color: '#fff',
                    fillColor: '#144BAB',
                    border: [false, false, false, false]
                  },
                  {
                    text: 'Remarks/Note',
                    bold: true,
                    alignment: 'center',
                    color: '#fff',
                    fillColor: '#144BAB',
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

const TransactionReport = () => {
  const { REPORT_TITLE_TXT, TRANSACTION_TXT } = BREADCRUMB_TEXT.report;
  const [query, setQuery] = useState(
    `PostingStatus=both&FromDate=${getCurrentDate()}&ToDate=${getCurrentDate()}&PostingType=both`
    // `PostingStatus=both&FromDate=${getLastWeekDate()}&ToDate=${getCurrentDate()}&PostingType=both`
    // `&DateFilter=vd`
  );
  const [showInSinglePage, setShowInSinglePage] = useState('yes');
  const [hasSubmittedFilter, setHasSubmittedFilter] = useState(false);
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
    setHasSubmittedFilter(true);
    setIsAccordion0Open(false);
    setIsAccordion1Open(true);
  };

  const { page, size, setPage, setSize, rollbackPageByRecords } =
    useAccUrlPagination();

  const handleExport = () => {
    const fileName = 'Transaction Report';
    downloadExcel(
      API.ExportExcelForTransactionReport,
      { ...mapQueryStringToFormData(query), pageNumber: page, pageSize: size },
      fileName
    );
  };

  // getting summary table data
  const {
    data: transactionReportsDataFromAPI = {},
    isLoading: transactionReportsLoading,
    isSuccess
  } = useGET(
    `${API.ModuleWiseTransactionReport}?PageNumber=${page}&PageSize=${size}&${query}&ignoreYearClose=false`,
    undefined,
    hasSubmittedFilter
  );

  let transactionReportsData = {};
  if (transactionReportsDataFromAPI?.data?.data?.length > 0) {
    transactionReportsData = {
      ...transactionReportsDataFromAPI,
      data: {
        ...transactionReportsDataFromAPI?.data,
        data: transactionReportsDataFromAPI?.data?.data?.map(
          ({ accName, accountNo, ...rest }) => ({
            ...rest,
            accName: `${accName} (${accountNo})`
          })
        )
      }
    };
  }

  const activateAlert = (text = 'Preparing Report') => {
    Swal.fire({
      title: text,
      icon: 'info',
      iconHtml: '<i class="fas fa-hourglass" style="font-size:40px; "></i>',
      html: 'This may take a while, please wait...',
      allowOutsideClick: false,
      allowEscapeKey: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });
  };

  // PDF transaction data
  const { refetch: refetchPdfData } = useGET(
    `${API.GetTransactionReport}?${query}`,
    { pageNumber: page, pageSize: size, ignoreYearClose: false },
    false
  );

  useEffect(() => {
    rollbackPageByRecords(transactionReportsData?.data?.totalRecords);
  }, [isSuccess]);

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
      header: 'Voucher Number',
      accessorKey: 'documentNumber',
      filterFn: 'customFilter'
    },
    {
      header: 'Voucher Type',
      accessorKey: 'voucherCategoryName'
    },
    {
      header: 'Particular',
      accessorKey: 'accName',
      filterFn: 'customFilter'
      // cell: ({ getValue, row }) => `${getValue()} (${row?.original?.accountNo})`
    },
    // {
    //   header: 'Narration',
    //   accessorKey: 'genParticular',
    //   cell: ({ getValue }) => (
    //     <>
    //       <CustomOverlay body={getValue()} />
    //     </>
    //   )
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
      header: 'Voucher Date',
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
      // enableSorting: false,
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
      <AccPageTitle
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
                  {!hasSubmittedFilter ? (
                    <div className="alert alert-info" role="alert">
                      <p className="m-0 text-success text-center fs-5">
                        Please filter to view{' '}
                        <strong>transaction report</strong> data
                      </p>
                    </div>
                  ) : (
                    <>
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
                            onClick={async () => {
                              activateAlert();
                              const result = await refetchPdfData();
                              Swal.close();
                              generateTransactionMasterDetailsReport(
                                result?.data?.data?.data,
                                showInSinglePage
                              );
                            }}
                            className={`btn btn-success shadow sharp me-1`}
                            disabled={
                              !(transactionReportsData?.data?.totalRecords > 0)
                            }>
                            <BsFiletypePdf className="fs-3" />
                          </button>
                        </CommonTooltip>

                        <select
                          className="form-select"
                          style={{ maxWidth: '230px' }}
                          id="is-all-content-in-single-page"
                          name="is-all-content-in-single-page"
                          onChange={(e) =>
                            setShowInSinglePage(e?.target?.value)
                          }
                          value={showInSinglePage}
                          disabled={
                            !(transactionReportsData?.data?.totalRecords > 0)
                          }>
                          <option value={'yes'}>One report per page</option>
                          <option value={'no'}>Multiple report per page</option>
                        </select>
                      </div>

                      <DataTable
                        columns={transactionColumns}
                        data={transactionReportsData?.data?.data ?? []}
                        page={page}
                        size={size}
                        setPage={setPage}
                        setSize={setSize}
                        isLoading={
                          hasSubmittedFilter && transactionReportsLoading
                        }
                        totalPages={transactionReportsData?.data?.totalPages}
                        totalRecords={
                          transactionReportsData?.data?.totalRecords
                        }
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
                            bgColor: 'btn-success',
                            tooltip: 'View'
                          }
                        ]}
                        isHeaderSticky={true}
                        isFooterSticky={true}
                      />
                    </>
                  )}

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

export default TransactionReport;

