import React, { useState } from 'react';
import sanitizeRichText from '@/shared/utils/sanitizeRichText';
import { useLocation } from 'react-router-dom';
import { API } from '../api/endpoints';
import useGET from '../hooks/useGet';
import { dateFormatter } from '../../utilities/dateFormatter';
import { Table } from 'react-bootstrap';
import { BREADCRUMB_TEXT } from '../utils/breadcrumb-text';
import CommonTooltip from '../../accounting/components/common/CommonTooltip';
import { BsFiletypePdf } from 'react-icons/bs';
import AccPageTitle from '../../accounting/components/common/AccPageTitle';
import getDefinition, {
  getMultipleDefinition
} from '../helpers/pdfDocumentDefinition';

//pdfMake
import pdfMake from 'pdfmake/build/pdfmake.js';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import { getFormattedFileName } from '../../accounting/utils/commonFunc';

pdfMake.vfs = vfs_fonts;
pdfMake.fonts = {
  poppins: {
    normal: 'poppinsRegular',
    bold: 'poppinsBold'
  }
};

/**
 * Same two options accounting's TransactionReportPreview offers, kept as plain
 * values because this control is a native <select>, not react-select.
 */
const PDF_PAGE_OPTIONS = [
  { label: 'One report per page', value: 'yes' },
  { label: 'Multiple report per page', value: 'no' }
];

const ReportDetails = () => {
  const { REQUISITION_TITLE__TXT, REQUISITION_REPORTS_TXT } = BREADCRUMB_TEXT;

  /**
   * Owned here, not by the page title.
   *
   * This used to live inside requisition's own PageTitle (`isPdf` +
   * `downloadPdf`), which is the only thing that component had over
   * AccPageTitle. Accounting puts the same control in the report's own content
   * toolbar instead (TransactionReportPreview.jsx), keeping the page title to
   * breadcrumb + back arrow - so it moves here and that component goes away.
   */
  const [showInSinglePage, setShowInSinglePage] = useState(
    PDF_PAGE_OPTIONS[0].value
  );

  const location = useLocation();
  // Access search parameters from the location object
  const searchParams = new URLSearchParams(location.search);
  const queryParams = {};
  for (const [key, value] of searchParams.entries()) {
    queryParams[key] = value;
  }
  const searchQuery = Object.entries(queryParams)
    .filter((query = []) => Boolean(query[1]))
    .map(([key, value]) => `${key}=${value}`)
    .join('&');

  // GET Requisition Report
  const { data, isLoading } = useGET({
    apiEndpoint: `${API.GET_REQUISITION_REPORT}?${searchQuery}`
  });

  // add custom attribute on elements
  function addCustomAttributeToTd(htmlString, customAttribute) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlString, 'text/html');

    const tdElements = doc.querySelectorAll('td');

    tdElements.forEach((td) => {
      const existingStyle = td.getAttribute('style') || '';

      td.setAttribute('style', existingStyle + ';' + customAttribute);
    });

    const modifiedHtmlString = new XMLSerializer().serializeToString(doc);

    return modifiedHtmlString;
  }

  function renderHTMLContent(remarks) {
    if (remarks) {
      if (remarks?.includes('<td')) {
        const originalHtmlString = remarks;

        const modifiedHtmlString = addCustomAttributeToTd(
          originalHtmlString,
          'border: 1px solid rgba(0, 0, 0, 0.1)'
        );

        return (
          <div
            dangerouslySetInnerHTML={{
              __html: sanitizeRichText(modifiedHtmlString)
            }}></div>
        );
      }

      return (
        <div
          dangerouslySetInnerHTML={{
            __html: sanitizeRichText(remarks)
          }}></div>
      );
    }

    return <p className="text-center">No Details</p>;
  }

  const printPDF = (content, fileName) => {
    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(fileName)}.pdf`);
  };

  const downloadMultiplePdf = (isSinglePagePerReport) => {
    // console.log(data?.data);

    pdfMake
      .createPdf(
        getMultipleDefinition(data?.data ?? [], isSinglePagePerReport),
        undefined,
        undefined,
        vfs_fonts
      )
      .download(`${getFormattedFileName('Bulk Requisition Report')}.pdf`);

    // console.log();
  };

  return (
    <>
      <AccPageTitle
        activeMenu={`${REQUISITION_REPORTS_TXT}`}
        motherMenu={REQUISITION_TITLE__TXT}
        subMenus={['Results']}
      />

      {/* PDF controls - same right-aligned toolbar shape accounting's report
          previews use, above the content rather than in the page title. */}
      <div className="d-flex justify-content-end align-items-center gap-2 mb-3">
        <select
          className="form-select w-auto"
          id="is-all-content-in-single-page"
          name="is-all-content-in-single-page"
          value={showInSinglePage}
          onChange={(e) => setShowInSinglePage(e?.target?.value)}>
          {PDF_PAGE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <CommonTooltip text={'PDF'}>
          <button
            type="button"
            className="btn btn-success shadow sharp"
            onClick={() => downloadMultiplePdf(showInSinglePage)}
            disabled={isLoading || !(data?.data?.length > 0)}>
            <BsFiletypePdf className="fs-3" />
          </button>
        </CommonTooltip>
      </div>

      <div className="row">
        <div className="col-lg-12">
          <div className="">
            <div className="d-flex gap-3 flex-column">
              {isLoading ? (
                // <Modal.Body>
                <div className="d-flex justify-content-center">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </div>
              ) : (
                <>
                  {data?.data?.length > 0 &&
                    data?.data?.map((item) => (
                      <div className="card-body bg-white rounded" key={item.id}>
                        {/* pdf button  */}
                        <div className="d-flex justify-content-end p-3">
                          <CommonTooltip text={'PDF'}>
                            <button
                              onClick={
                                () =>
                                  printPDF(
                                    getDefinition(item),
                                    `Requisition Report_${item.requisitionCode ?? ''}`
                                  )
                                // console.log('Working')
                              }
                              className={`btn btn-success shadow sharp me-1`}
                              // disabled={isLoading || ledgerDataLoading}
                            >
                              <BsFiletypePdf className="fs-3" />
                            </button>
                          </CommonTooltip>
                        </div>
                        {/* table */}
                        {/* `responsive` is the PROP, not a className: react-bootstrap wraps
                            the table in a <div class="table-responsive">, which is what makes
                            the horizontal scroll container. As a className it landed on the
                            <table> itself and did nothing of the sort. */}
                        <Table responsive className="table-bordered">
                          {/* Data rows belong in <tbody>. Two <thead>s (the
                              first one empty) is invalid, and <td> cells do
                              not belong in a thead either. */}
                          <tbody>
                            <tr>
                              <td className="p-2">
                                <span className="fw-bolder">
                                  Requisition Code :
                                </span>{' '}
                                {item.requisitionCode ?? ''}
                              </td>
                              <td className="p-2">
                                <span className="fw-bolder">Priority :</span>{' '}
                                {item.priorityName ?? ''}
                              </td>
                              <td className="p-2">
                                <span className="fw-bolder">Status :</span>{' '}
                                {item.statusName ?? ''}
                              </td>
                            </tr>
                            <tr>
                              <td className="p-2" colSpan={3}>
                                <span className="fw-bolder">Subject :</span>{' '}
                                {item.subject ?? ''}
                              </td>
                            </tr>
                            <tr>
                              <td className="p-2" colSpan={2}>
                                <span className="fw-bolder">Raised By :</span>{' '}
                                {item.requestedUser ?? ''}
                              </td>
                              <td className="p-2">
                                <span className="fw-bolder">
                                  Requisition Date :
                                </span>{' '}
                                {'' + dateFormatter(item.requisitionDate)}
                              </td>
                            </tr>
                            <tr>
                              <td className="p-2" colSpan={2}>
                                <span className="fw-bolder">Approved By :</span>{' '}
                                {item.requisitionApproverRemarks?.length > 0
                                  ? item.requisitionApproverRemarks
                                      .map(
                                        (approver) =>
                                          `${approver.approverName} <${approver.approverMail}>`
                                      )
                                      .join(', ')
                                  : ''}
                              </td>
                              <td className="p-2">
                                <span className="fw-bolder">
                                  Approval Date :
                                </span>{' '}
                                {'' + dateFormatter(item.approvedDate)
                                  ? dateFormatter(item.approvedDate)
                                  : ''}
                              </td>
                            </tr>
                            <tr>
                              <td className="p-2">
                                <span className="fw-bolder">
                                  Requisition Type :
                                </span>{' '}
                                {item.requisitionTypeName ?? ''}
                              </td>
                              <td className="p-2 ">
                                <span className="fw-bolder">Department :</span>{' '}
                                {item.department ?? ''}
                              </td>
                              <td className="p-2 ">
                                <span className="fw-bolder">
                                  Total Amount :
                                </span>{' '}
                                {item.totalAmount}
                              </td>
                            </tr>
                          </tbody>
                        </Table>
                        <Table responsive className="table-bordered">
                          {/* One <thead> for the caption row, one <tbody> for
                              the content - it was two <thead>s, both holding
                              <td>s. */}
                          <thead>
                            <tr>
                              <td className="fw-bolder">Details</td>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td className="p-2">
                                {renderHTMLContent(item?.remarks ?? '')}
                              </td>
                            </tr>
                          </tbody>
                        </Table>
                      </div>
                    ))}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ReportDetails;

