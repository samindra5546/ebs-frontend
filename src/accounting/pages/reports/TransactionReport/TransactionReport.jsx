// --- third-party packages ---
import { useCallback, useEffect, useState } from 'react';
import pdfMake from 'pdfmake/build/pdfmake';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import Swal from 'sweetalert2';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import useExcelDownload from '@accounting/hooks/use-download-excel';
import useGET from '@accounting/hooks/use-get.hook';
import useAccUrlPagination from '@accounting/hooks/useAccUrlPagination';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import { resolveCurrencyCode } from '@accounting/utils/branchCurrency';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { getFormattedFileName } from '@accounting/utils/commonFunc';
import {
  formatNameWithCode,
  postingKeyTypesMap
} from '@accounting/utils/constants';
import { convertAmountToWords } from '@accounting/utils/numberToWordsBD';
import { orderTransactionDataWithSorting } from '@accounting/utils/orderTransactionData';
import amountFormatter, {
  parseAmountToNumber
} from '@accounting/utils/other-text';
import {
  REPORT_PRIMARY_BG,
  REPORT_PRIMARY_TEXT
} from '@accounting/utils/reportTheme';

// --- local ---
import TransactionReportFilter_Latest from './TransactionReportFilter_Latest';
import TransactionReportPreview from './TransactionReportPreview';

// S / C / E pair for this report's PDF. GL is included here — unlike the
// shared getSCEIndicator, which deliberately blanks GL rows.
const SPGL_FIELDS_BY_TYPE = {
  Bank: ['bankAccountName', 'bankAccountNo'],
  Gateway: ['bankAccountName', 'bankAccountNo'],
  Customer: ['customerName', 'customerCode'],
  Vendor: ['supplierName', 'supplierCode'],
  GL: ['chartofAccountName', 'chartOfAccountNo']
};

const resolveSpglPair = (item) => {
  const postingType = postingKeyTypesMap?.get(item?.postingKeyType);
  const [nameKey, codeKey] = SPGL_FIELDS_BY_TYPE[postingType] ?? [];
  return [item?.[nameKey], item?.[codeKey]];
};

function generateTransactionMasterDetailsReport(data, showInSinglePage) {
  // currencyCode comes from the same resolved value the Dr./Cr. column headers
  // are labelled from, so the words and the figures always agree.
  const totalDrCrAmountInWords = (totalDrCrAmount, currencyCode) => {
    if (totalDrCrAmount) {
      const amountToNumber = parseAmountToNumber(totalDrCrAmount);
      return convertAmountToWords(amountToNumber, currencyCode);
    }
    return '';
  };

  const documentDefinition = createDocDef(
    {
      pageOrientation: 'portrait',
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
        number: {
          alignment: 'right'
        }
      },
      content: [
        data?.map((master, index) => {
          /**
           * One currency per voucher, resolved once and used by BOTH the
           * Dr./Cr. column headers and the amount-in-words in the footer.
           *
           * Previously the two disagreed whenever the master carried no
           * currency: the headers printed "Dr. Amount (-)" while the words
           * below still read as Taka, because the converter defaulted to BDT.
           * Falling back to the active branch (branchCurrency.js) gives both
           * the same honest answer.
           *
           * CODE ONLY, no symbol - pdfmake's embedded fonts have no glyph for
           * the Taka sign and most other non-Latin currency symbols, so a
           * symbol renders as a blank box. The on-screen twin shows
           * "(BDT - <symbol>)"; that divergence is the font's limit, not an
           * oversight. Same rule as transactionPDFMaker.js.
           */
          const currencyCode = resolveCurrencyCode(
            master?.currencyInformationCode
          );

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
            const [spglName, spglCode] = resolveSpglPair(item);

            const combinedAccName = [
              item?.chartofAccountName,
              item?.departmentSetupName,
              item?.airportName,
              item?.posName
            ]
              .filter(Boolean)
              .join('  ->  ');

            return {
              // postingKey: {
              //   text: item?.postingKeyName ?? '',
              //   style: 'tableData'
              // },
              accNo: {
                text: item?.chartOfAccountNo ?? '',
                style: 'tableData'
              },
              accName: {
                text: combinedAccName ?? '',
                style: 'tableData'
              },
              spgl: {
                text: formatNameWithCode(spglName, spglCode),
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
              // Rescaled for portrait (was [60, 100, 100, 65, 65, '*'] under
              // landscape's wider usable page area).
              widths: [40, 68, 68, 45, 45, '*'],
              headerRows: 1,
              body: [
                [
                  {
                    text: 'Account Number',
                    bold: true,
                    alignment: 'center',
                    color: REPORT_PRIMARY_TEXT,
                    fillColor: REPORT_PRIMARY_BG,
                    border: [false, false, false, false]
                  },
                  {
                    text: 'Account Name',
                    bold: true,
                    alignment: 'center',
                    color: REPORT_PRIMARY_TEXT,
                    fillColor: REPORT_PRIMARY_BG,
                    border: [false, false, false, false]
                  },
                  {
                    // text: 'S / C / E',
                    text: 'Sub Ledger',
                    bold: true,
                    alignment: 'center',
                    color: REPORT_PRIMARY_TEXT,
                    fillColor: REPORT_PRIMARY_BG,
                    border: [false, false, false, false]
                  },
                  {
                    text: `Dr. Amount${currencyCode ? ` (${currencyCode})` : ''}`,
                    bold: true,
                    alignment: 'center',
                    color: REPORT_PRIMARY_TEXT,
                    fillColor: REPORT_PRIMARY_BG,
                    border: [false, false, false, false]
                  },
                  {
                    text: `Cr. Amount${currencyCode ? ` (${currencyCode})` : ''}`,
                    bold: true,
                    alignment: 'center',
                    color: REPORT_PRIMARY_TEXT,
                    fillColor: REPORT_PRIMARY_BG,
                    border: [false, false, false, false]
                  },
                  {
                    text: 'Description',
                    bold: true,
                    alignment: 'center',
                    color: REPORT_PRIMARY_TEXT,
                    fillColor: REPORT_PRIMARY_BG,
                    border: [false, false, false, false]
                  }
                ],
                ...tableBody,
                [
                  { text: 'Total Amount: ', style: 'number', colSpan: 3 },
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
                // [
                //   {
                //     text: `Converted to USD (${amountFormatter(master?.moduleWiseTransactionResponseDetailsDto?.[0]?.usdConversionRate)}):`, //\u0024,
                //     style: 'number',
                //     colSpan: 3
                //   },
                //   {},
                //   {},
                //   {
                //     text: amountFormatter(master?.totalInUSD) ?? '',
                //     style: 'number'
                //   },
                //   {
                //     text: amountFormatter(master?.totalInUSD) ?? '',
                //     style: 'number'
                //   },
                //   {}
                // ],
                // [
                //   {
                //     text: `Converted to BDT (${amountFormatter(master?.moduleWiseTransactionResponseDetailsDto?.[0]?.bdtConversionRate)}):`, //\u09F3
                //     style: 'number',
                //     colSpan: 3
                //   },
                //   {},
                //   {},
                //   {
                //     text: amountFormatter(master?.totalInBDT) ?? '',
                //     style: 'number'
                //   },
                //   {
                //     text: amountFormatter(master?.totalInBDT) ?? '',
                //     style: 'number'
                //   },
                //   {}
                // ]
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
                    text: `${totalDrCrAmountInWords(master?.total, currencyCode)}`,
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
                    text: `Particular: ${master?.genParticular ?? ''}`,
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
}

const TransactionReport = () => {
  const { REPORT_TITLE_TXT, TRANSACTION_TXT } = BREADCRUMB_TEXT.report;

  const [query, setQuery] = useState('');
  const [hasSubmittedFilter, setHasSubmittedFilter] = useState(false);
  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);
  const [columnFilters, setColumnFilters] = useState([]);
  const [globalFilter, setGlobalFilter] = useState('');

  const handleFilteredDataChange = useCallback((_data, filters, search) => {
    setColumnFilters(filters ?? []);
    setGlobalFilter(search ?? '');
  }, []);

  // PARTIAL match only: the PDF export fetches a different (master/detail
  // voucher) shape than the on-screen preview rows, so only fields that
  // genuinely exist at the master level can be matched here. Filters on
  // total/dataSourceName/entryDate/postedDate are silently skipped
  // rather than guessed at — Excel export isn't covered at all, since it's
  // a server-generated file download with no client-side data to filter.
  const pdfColumnValueGetters = {
    documentNumber: (item) => item?.documentNumber,
    transDate: (item) => dateFormatter(item?.transDate),
    voucherCategoryName: (item) => item?.voucherCategoryName,
    // Mirrors the preview's 'accName' column accessorFn exactly - same id, same
    // combination. If these two ever drift, a Particular filter applied on
    // screen stops matching anything in the PDF.
    accName: (item) =>
      [item?.accName, item?.accountNo && `(${item.accountNo})`]
        .filter(Boolean)
        .join(' ')
  };

  const matchesPdfColumnFilters = (item, filters) =>
    filters.every(({ id, value }) => {
      if (value === '' || value === undefined || value === null) return true;
      const getValue = pdfColumnValueGetters[id];
      if (!getValue) return true;
      const itemValue = getValue(item);
      if (typeof itemValue === 'boolean')
        return String(itemValue) === String(value);
      return itemValue
        ?.toString()
        .toLowerCase()
        .includes(String(value).trim().toLowerCase());
    });

  const matchesPdfGlobalFilter = (item, search) => {
    if (!search?.trim()) return true;
    const lowerSearch = search.trim().toLowerCase();
    return Object.values(pdfColumnValueGetters).some((getValue) =>
      getValue(item)?.toString().toLowerCase().includes(lowerSearch)
    );
  };

  const matchesPdfExportFilters = (item) =>
    matchesPdfColumnFilters(item, columnFilters) &&
    matchesPdfGlobalFilter(item, globalFilter);

  const handleAccordion0Toggle = () => setIsAccordion0Open(!isAccordion0Open);
  const handleAccordion1Toggle = () => setIsAccordion1Open(!isAccordion1Open);

  // Currency the filter actually asked for, read back off the submitted query
  // string. The filter omits this key entirely when the branch's own currency is
  // selected (see toReportPayloadCurrency + buildQueryString dropping nulls), so
  // absent here means "as booked" - which is exactly what General expects.
  const selectedCurrencyCode =
    new URLSearchParams(query).get('currencyCode') ?? undefined;

  const handleSetQuery = (newQuery) => {
    setQuery(newQuery);
    setHasSubmittedFilter(true);
    setIsAccordion0Open(false);
    setIsAccordion1Open(true);
  };

  const { page, size, setPage, setSize, rollbackPageByRecords } =
    useAccUrlPagination();

  // preview table data
  const {
    data: transactionReportsDataFromAPI = {},
    isLoading: transactionReportsLoading,
    isSuccess
  } = useGET(
    `${API.ModuleWiseTransactionReport}?PageNumber=${page}&PageSize=${size}&${query}&ignoreYearClose=false`,
    undefined,
    hasSubmittedFilter
  );

  // PDF download get request
  const { refetch: refetchPdfData } = useGET(
    `${API.GetTransactionReport}?${query}`,
    { pageNumber: page, pageSize: size, ignoreYearClose: false },
    false
  );

  const mapQueryStringToFormData = (queryString) => {
    const params = new URLSearchParams(queryString);

    const formData = {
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
      dataSource: null,
      currencyCode: '',
      branchIds: []
    };

    const numberKeys = new Set([
      'userId',
      'moduleWiseTransactionId',
      'financialyearId',
      'dataSource'
    ]);
    const dateKeys = new Set(['fromDate', 'toDate']);

    params.forEach((value, key) => {
      const lowerKey = key.toLowerCase();

      if (numberKeys.has(key)) {
        formData[key] = Number(value);
        return;
      }

      if (lowerKey === 'isposted' || lowerKey === 'postingstatus') {
        formData.isPosted =
          value === 'both' ? null : value.toLowerCase() === 'true';
        return;
      }

      if (dateKeys.has(key)) {
        formData[key] = value;
        return;
      }

      formData[key] = value;
    });

    return formData;
  };

  // excel download
  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  const handleExport = useCallback(() => {
    const fileName = 'Transaction Report';
    downloadExcel(
      API.ExportExcelForTransactionReport,
      {
        ...mapQueryStringToFormData(query),
        pageNumber: page,
        pageSize: size,
        ignoreYearClose: false
      },
      fileName
    );
  }, [query, page, size]);

  const activateAlert = (text = 'Preparing Report') => {
    Swal.fire({
      title: text,
      icon: 'info',
      iconHtml: '<i class="fas fa-hourglass" style="font-size:40px; "></i>',
      text: 'This may take a while, please wait...',
      allowOutsideClick: false,
      allowEscapeKey: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });
  };

  const handlePdfDownload = useCallback(
    async (showInSinglePageValue) => {
      activateAlert();
      const result = await refetchPdfData();
      Swal.close();

      const masterList = (result?.data?.data?.data || []).filter(
        matchesPdfExportFilters
      );

      if (masterList.length > 0)
        generateTransactionMasterDetailsReport(
          masterList,
          showInSinglePageValue
        );
    },
    [refetchPdfData, columnFilters, globalFilter]
  );

  useEffect(() => {
    rollbackPageByRecords(transactionReportsDataFromAPI?.data?.totalRecords);
  }, [isSuccess]);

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
                    <TransactionReportPreview
                      transactionReportsDataFromAPI={
                        transactionReportsDataFromAPI
                      }
                      transactionReportsLoading={transactionReportsLoading}
                      hasSubmittedFilter={hasSubmittedFilter}
                      page={page}
                      size={size}
                      setPage={setPage}
                      setSize={setSize}
                      excelLoading={excelLoading}
                      handleExport={handleExport}
                      handlePdfDownload={handlePdfDownload}
                      onFilteredDataChange={handleFilteredDataChange}
                      totalRecords={
                        transactionReportsDataFromAPI?.data?.totalRecords
                      }
                      currencyCode={selectedCurrencyCode}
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
