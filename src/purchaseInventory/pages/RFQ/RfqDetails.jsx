// --- third-party packages ---
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { useLocation } from 'react-router-dom';
import pdfMake from 'pdfmake/build/pdfmake.js';

// --- @accounting module ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import { getFormattedFileName } from '@accounting/utils/commonFunc';
import amountFormatter from '@accounting/utils/other-text';
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import { getPdfCompany } from '@accounting/utilities/pdfCompanyStore';
import { buildCompanyAddress } from '@accounting/utilities/pdfCompanyHeader';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';

// --- other modules ---
import { format } from '@/shared/utils/dateFns';
import sanitizeRichText from '@/shared/utils/sanitizeRichText';

// --- @purchaseInventory module ---
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';
import useGET from '@purchaseInventory/hooks/use-get.hook';
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';

// --- local ---
import { RFQ_QUOTATION_REQUIREMENTS } from './rfqDetails.constants';
import { buildRfqPdfContent } from './rfqDetailsPdfContent';
import RfqAttachmentList from './RfqAttachmentList';
import styles from './rfqDetails.module.css';

const show = (value) => (value === 0 || value ? value : '-');
const dateRender = (value) =>
  value ? format(new Date(value), 'dd-MMM-yyyy') : '-';

const InfoRow = ({ label, value }) => (
  <div className={styles.infoRow}>
    <span className={styles.infoLabel}>{label}</span>
    <span className={styles.infoValue}>: {show(value)}</span>
  </div>
);

const RfqDetails = () => {
  const location = useLocation();
  const id = location.state?.data?.id;

  const { MOTHER_MENU, ACTIVE_MENU, VIEW } = BREADCRUMB_TEXT.rfq;

  const { data: rfqRes, isLoading } = useGET(
    `${API.GET_RFQ}/${id}`,
    null,
    Boolean(id)
  );
  const INFO = rfqRes?.data ?? {};
  const items = INFO.items ?? [];

  const { company } = getPdfCompany();
  const fileName = getFormattedFileName(INFO.rfqNo || 'RFQ');

  const buildPdf = () =>
    pdfMake.createPdf(
      createDocDef({ content: buildRfqPdfContent(INFO) }, fileName),
      undefined,
      undefined,
      vfs_fonts
    );

  const handlePrint = () => buildPdf().print();
  const handleDownloadPdf = () => buildPdf().download(`${fileName}.pdf`);

  return (
    <>
      <AccPageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={ACTIVE_MENU}
        subMenus={[VIEW]}
        isBack
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div
              className={`d-flex justify-content-end gap-2 mt-3 me-3 ${styles.noPrint}`}>
              <CommonTooltip text="Print">
                <button
                  type="button"
                  className="btn btn-success shadow sharp me-1"
                  onClick={handlePrint}
                  disabled={isLoading}>
                  <BsPrinter className="fs-3" />
                </button>
              </CommonTooltip>
              <CommonTooltip text="PDF">
                <button
                  type="button"
                  className="btn btn-success shadow sharp me-1"
                  onClick={handleDownloadPdf}
                  disabled={isLoading}>
                  <BsFiletypePdf className="fs-3" />
                </button>
              </CommonTooltip>
            </div>

            <div className="card-body">
              <div className={`bg-white p-4 ${styles.printArea}`}>
                <div className={styles.companyHeader}>
                  <h4 className="mb-1">{show(company?.name)}</h4>
                  <div>{buildCompanyAddress(company) || ''}</div>
                  <div className="fw-bold mt-2">RFQ</div>
                </div>

                <div className="row mb-3 align-items-start">
                  <div className="col-12 col-lg-6">
                    <InfoRow
                      label="Requisition No"
                      value={INFO.requisitionNos}
                    />
                    <InfoRow label="Branch" value={INFO.branchName} />
                    <InfoRow label="Department" value={INFO.departmentName} />
                    <InfoRow label="Purpose" value={INFO.purposeName} />
                    <InfoRow label="Status" value={INFO.statusName} />
                    <InfoRow
                      label="Ordering Date"
                      value={dateRender(INFO.orderingDate)}
                    />
                    <InfoRow
                      label="Total Est. Amount"
                      value={amountFormatter(INFO.totalEstAmount)}
                    />
                    <InfoRow
                      label="Quotes Received"
                      value={`${INFO.quotesReceived ?? 0} of ${
                        INFO.suppliers?.length ?? 0
                      }`}
                    />
                    <InfoRow label="CS No" value={INFO.csNo} />
                    <InfoRow label="Sent By" value={INFO.sentByName} />
                    <InfoRow
                      label="Sent Date"
                      value={dateRender(INFO.sentDate)}
                    />
                    <InfoRow label="Closed By" value={INFO.closedByName} />
                    <InfoRow
                      label="Closed Date"
                      value={dateRender(INFO.closedDate)}
                    />
                    <InfoRow label="Close Reason" value={INFO.closeReason} />
                  </div>
                  <div className="col-12 col-lg-6">
                    <InfoRow label="RFQ No" value={INFO.rfqNo} />
                    <InfoRow label="Subject" value={INFO.subject} />
                    <InfoRow
                      label="Vendor(s)"
                      value={(INFO.suppliers ?? [])
                        .map((s) => s?.supplierName)
                        .join(', ')}
                    />
                    <InfoRow
                      label="Delivery Location"
                      value={INFO.deliveryWarehouseName}
                    />
                    <InfoRow
                      label="RFQ Date"
                      value={dateRender(INFO.rfqDate)}
                    />
                    <InfoRow
                      label="Quotation Submission End Date"
                      value={dateRender(INFO.submissionDeadline)}
                    />
                    <InfoRow
                      label="Delivery Date"
                      value={dateRender(INFO.deliveryDate)}
                    />
                    <InfoRow label="Currency" value={INFO.currencyCode} />
                  </div>
                </div>

                <table className={styles.grid}>
                  <thead>
                    <tr>
                      <th>Sl. No</th>
                      <th>Item Name</th>
                      <th>Specification With Brand &amp; Origin</th>
                      <th>Unit</th>
                      <th>Required Qty</th>
                      <th>Unit Price</th>
                      <th>Total Amount</th>
                      <th>Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.length ? (
                      items.map((item, index) => (
                        <tr key={item.id ?? index}>
                          <td className="text-center">
                            {item.slNo ?? index + 1}
                          </td>
                          <td>
                            {[item.itemCode, item.productName]
                              .filter(Boolean)
                              .join(' · ') || '-'}
                          </td>
                          <td>{show(item.description)}</td>
                          <td className="text-center">{show(item.uomName)}</td>
                          <td className="text-end">
                            {amountFormatter(item.quantity)}
                          </td>
                          <td className="text-end">
                            {amountFormatter(item.estUnitPrice)}
                          </td>
                          <td className="text-end">
                            {amountFormatter(item.estAmount)}
                          </td>
                          <td>{show(item.remarks)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={8} className="text-center">
                          No items
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>

                <table className={styles.grid}>
                  <thead>
                    <tr>
                      <th>Vendor Code</th>
                      <th>Vendor Name</th>
                      <th>Email</th>
                      <th>Email Sent</th>
                      <th>Email Sent Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(INFO.suppliers ?? []).length ? (
                      INFO.suppliers.map((vendor, index) => (
                        <tr key={vendor.id ?? index}>
                          <td>{show(vendor.supplierCode)}</td>
                          <td>{show(vendor.supplierName)}</td>
                          <td>{show(vendor.supplierEmail)}</td>
                          <td className="text-center">
                            {vendor.isEmailSent ? 'Yes' : 'No'}
                          </td>
                          <td>{dateRender(vendor.emailSentDate)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="text-center">
                          No vendors
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>

                {INFO.details && (
                  <div className="mb-3">
                    <div className="fw-bold">Details</div>
                    <div
                      dangerouslySetInnerHTML={{
                        __html: sanitizeRichText(INFO.details)
                      }}
                    />
                  </div>
                )}

                <table className={styles.grid}>
                  <thead>
                    <tr>
                      <th colSpan={2} className="text-start">
                        Please mention following information clearly in your
                        quotation :
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {RFQ_QUOTATION_REQUIREMENTS.map((text, index) => (
                      <tr key={text}>
                        <td style={{ width: '3rem' }}>{index + 1}.</td>
                        <td>{text}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {INFO.attachments?.length > 0 && (
                  <div className={styles.noPrint}>
                    <div className="fw-bold">Attachments</div>
                    <RfqAttachmentList attachments={INFO.attachments} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default RfqDetails;
