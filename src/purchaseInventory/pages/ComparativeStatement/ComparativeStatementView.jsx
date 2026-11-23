// --- third-party packages ---
import pdfMake from 'pdfmake/build/pdfmake.js';
import { Fragment, useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { MdSend } from 'react-icons/md';
import { useLocation } from 'react-router-dom';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useGET from '@purchaseInventory/hooks/use-get.hook';
import QuotationAttachmentList from '@purchaseInventory/pages/Quotation/QuotationAttachmentList';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';
import { toNumber } from '@purchaseInventory/Utils/documentFormHelpers';
import purchaseInventoryAxiosInstance from '@purchaseInventory/Utils/purchaseInventoryAxiosInstance';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import { getFormattedFileName } from '@accounting/utils/commonFunc';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import amountFormatter, {
  checkForConfirmation
} from '@accounting/utils/other-text';

// --- local ---
import {
  buildAwardSummary,
  buildViewComparison,
  formatViewDate,
  getTermRows
} from './comparativeStatementEntry.constants';
import {
  buildCsPdfContent,
  getCsPdfFontSize
} from './comparativeStatementPdfContent';
import {
  isApprovedStatus,
  isAwaitingApproval
} from './comparativeStatementSetup.constants';
import styles from './ComparativeStatementView.module.css';
import layout from './ComparativeStatementViewLayout.module.css';

const money = (value) => amountFormatter(toNumber(value));

const pillTone = (statusName) => {
  if (isApprovedStatus(statusName)) return 'green';
  if (isAwaitingApproval(statusName)) return 'orange';
  return String(statusName ?? '').toLowerCase() === 'rejected'
    ? 'red'
    : 'neutral';
};

const ComparativeStatementViewBody = ({ cs, comparison, listRow, refetch }) => {
  const [remarks, setRemarks] = useState('');
  const [busy, setBusy] = useState(false);

  const currency = cs.currencyCode;
  const prNo = listRow?.requisitionNos || '—';
  const isApproved = isApprovedStatus(cs.statusName);
  const isRejected = String(cs.statusName ?? '').toLowerCase() === 'rejected';
  const isPending = isAwaitingApproval(cs.statusName);

  const view = useMemo(
    () => buildViewComparison(cs, comparison),
    [cs, comparison]
  );
  const summary = useMemo(() => buildAwardSummary(cs), [cs]);
  const termRows = useMemo(() => getTermRows(currency), [currency]);
  const totalLines = view.lines.length || (cs.items ?? []).length;
  const allVendors = comparison?.vendors ?? [];
  const submittedCount = view.vendors.length;
  const awardedNames = summary.map((row) => row.supplierName).join(', ');

  const decide = async (status) => {
    if (status === 4 && !remarks.trim()) {
      notifyError('Enter the approver remarks before rejecting');
      return;
    }
    setBusy(true);
    try {
      await purchaseInventoryAxiosInstance.post(
        `${API.CHANGE_STATUS_COMPARATIVE_STATEMENT}/${cs.id}`,
        status === 4 ? { status, remarks: remarks.trim() } : { status }
      );
    } catch (error) {
      setBusy(false);
      notifyError(
        error?.response?.data?.message ||
          `Failed to ${status === 4 ? 'reject' : 'approve'} comparative statement`
      );
      return;
    }
    setBusy(false);
    notifySuccess(
      status === 4
        ? 'Comparative statement rejected'
        : 'Comparative statement approved'
    );
    refetch();
  };

  const handleSendPo = async () => {
    const confirmed = await checkForConfirmation({
      msg: `Create and send the purchase order(s) for ${cs.csNo}? Each winning vendor is emailed.`
    });
    if (!confirmed) return;
    setBusy(true);
    try {
      const res = await purchaseInventoryAxiosInstance.post(
        `${API.SEND_PO_COMPARATIVE_STATEMENT}/${cs.id}`
      );
      notifySuccess(res?.data?.message || 'Purchase order(s) sent');
      refetch();
    } catch (error) {
      notifyError(error?.response?.data?.message || 'Failed to send PO');
    } finally {
      setBusy(false);
    }
  };

  // Same as the RFQ details page: a pdfmake document with the company
  // letterhead, printed or downloaded.
  const fileName = getFormattedFileName(cs.csNo || 'Comparative Statement');
  const buildPdf = () =>
    pdfMake.createPdf(
      createDocDef(
        {
          // One A4 page: tighter side margins, font sized to the row count.
          sideMargin: 28,
          defaultStyle: { fontSize: getCsPdfFontSize({ cs, view, summary }) },
          content: buildCsPdfContent({
            cs,
            view,
            summary,
            totalLines,
            prNo,
            vendorCount: allVendors.length
          })
        },
        fileName
      ),
      undefined,
      undefined,
      vfs_fonts
    );
  const handlePrint = () => buildPdf().print();
  const handleDownloadPdf = () => buildPdf().download(`${fileName}.pdf`);

  const decidedLine = [
    `${cs.statusName} by ${cs.decidedByName || '—'}`,
    formatViewDate(cs.decidedDate)
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <>
      <div className="d-flex justify-content-end gap-2 mt-3 me-3">
        <CommonTooltip text="Print">
          <button
            type="button"
            className="btn btn-success shadow sharp me-1"
            onClick={handlePrint}>
            <BsPrinter className="fs-3" />
          </button>
        </CommonTooltip>
        <CommonTooltip text="PDF">
          <button
            type="button"
            className="btn btn-success shadow sharp me-1"
            onClick={handleDownloadPdf}>
            <BsFiletypePdf className="fs-3" />
          </button>
        </CommonTooltip>
      </div>

      <div className={`card-body ${styles.content} ${layout.page}`}>
        <div className="d-flex justify-content-between align-items-start gap-2">
          <div>
            <div className={styles.eyebrow}>Comparative Statement</div>
            <h4 className="mb-1">{cs.rfqSubject}</h4>
            <div className={styles.subline}>
              {[cs.csNo, cs.rfqNo, prNo].filter(Boolean).join(' · ')}
            </div>
          </div>
          <div>
            <span
              className={`${styles.pill} ${styles[`pill_${pillTone(cs.statusName)}`]}`}>
              {cs.statusName}
            </span>
          </div>
        </div>

        <div className={`${styles.facts} mt-3`}>
          {[
            ['Branch', cs.branchName],
            ['Purpose', cs.purposeName],
            ['Selection', cs.selectionModeName],
            ['Currency', currency],
            [
              'Quotes Received',
              allVendors.length
                ? `${submittedCount} of ${allVendors.length} vendors`
                : '—'
            ],
            ['Awarded Total', `${currency} ${money(cs.totalAmount)}`],
            ['CS Date', formatViewDate(cs.csDate)],
            [
              'Submitted By',
              [cs.submittedByName, formatViewDate(cs.submittedDate)]
                .filter(Boolean)
                .join(' · ')
            ],
            ...(cs.displayCurrencyCode && cs.displayCurrencyCode !== currency
              ? [['Display Currency', cs.displayCurrencyCode]]
              : [])
          ].map(([label, value]) => (
            <div key={label}>
              <div className={styles.factLabel}>{label}</div>
              <div className={styles.factValue}>{value || '—'}</div>
            </div>
          ))}
        </div>

        {cs.isRateMissing && (
          <div className="alert alert-warning py-2 mt-3 mb-0">
            An exchange rate is missing for this statement
            {cs.displayCurrencyCode
              ? `, so amounts cannot be shown in ${cs.displayCurrencyCode}`
              : ''}
            .
          </div>
        )}

        <div className={styles.section}>
          <div className={styles.sectionTitle}>Award Summary</div>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className="text-start">Vendor</th>
                <th className="text-start">Quotation</th>
                <th className={styles.ctr}>Items</th>
                <th className={styles.num}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {summary.map((row) => (
                <tr key={row.supplierId}>
                  <td className="fw-semibold">{row.supplierName}</td>
                  <td className="text-muted">{row.quotationNo}</td>
                  <td className={styles.ctr}>
                    {row.items} / {totalLines}
                  </td>
                  <td className={styles.num}>{money(row.amount)}</td>
                </tr>
              ))}
              <tr className={styles.totalRow}>
                <td colSpan={3} className={styles.num}>
                  Total
                </td>
                <td className={styles.num}>
                  {currency} {money(cs.totalAmount)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {(cs.items ?? []).length > 0 && (
          <div className={styles.section}>
            <div className={styles.sectionTitle}>Awarded Items</div>
            <div className="table-responsive">
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>#</th>
                    <th className="text-start">Item</th>
                    <th className="text-start">Vendor</th>
                    <th className={styles.ctr}>Qty</th>
                    <th className={styles.num}>Rate</th>
                    <th className={styles.num}>Amount</th>
                    <th className="text-start">Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {cs.items.map((item) => (
                    <tr key={item.id}>
                      <td className="text-muted">{item.slNo}</td>
                      <td>
                        {item.productName}
                        {item.itemCode && (
                          <span className="text-muted"> ({item.itemCode})</span>
                        )}
                      </td>
                      <td>
                        {item.supplierName}
                        <span className="text-muted">
                          {' '}
                          · {item.quotationNo}
                        </span>
                      </td>
                      <td className={styles.ctr}>
                        {money(item.quantity)} {item.uomName}
                      </td>
                      <td className={styles.num}>{money(item.rate)}</td>
                      <td className={styles.num}>{money(item.amount)}</td>
                      <td className="text-muted">{item.remarks || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {view.lines.length > 0 && (
          <div className={styles.section}>
            <div className="d-flex justify-content-between align-items-baseline">
              <div className={styles.sectionTitle}>Item-wise Comparison</div>
              <span className={styles.legend}>
                ✓ selected · <span className={styles.lowest}>green</span> lowest
                rate
              </span>
            </div>
            <div className="table-responsive">
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>#</th>
                    <th className="text-start">Item</th>
                    <th className={styles.ctr}>Qty</th>
                    {view.vendors.map((vendor) => (
                      <th key={vendor.supplierId} className={styles.num}>
                        {vendor.supplierName}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {view.lines.map((line) => (
                    <tr key={line.rfqItemId}>
                      <td className="text-muted">{line.slNo}</td>
                      <td>{line.productName}</td>
                      <td className={styles.ctr}>
                        {money(line.rfqQuantity)} {line.uomName}
                      </td>
                      {line.cells.map(({ vendor, offer, isAwarded }) => (
                        <td
                          key={vendor.supplierId}
                          className={`${styles.num} ${isAwarded ? styles.awarded : ''} ${
                            offer?.isLowest && !isAwarded ? styles.lowest : ''
                          }`}>
                          {offer
                            ? `${isAwarded ? '✓ ' : ''}${money(offer.unitPrice)}`
                            : '—'}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr className={styles.totalRow}>
                    <td colSpan={3} className={styles.num}>
                      Quoted Total
                    </td>
                    {view.vendors.map((vendor) => (
                      <td
                        key={vendor.supplierId}
                        className={`${styles.num} ${
                          vendor.isLowestTotal ? styles.lowest : ''
                        }`}>
                        {money(vendor.totalAmount)}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {view.vendors.length > 0 && (
          <div className={styles.section}>
            <div className={styles.sectionTitle}>Key Terms</div>
            <div className="table-responsive">
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className="text-start">Term</th>
                    {view.vendors.map((vendor) => (
                      <th key={vendor.supplierId} className="text-start">
                        {vendor.supplierName}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {termRows.map((row) => (
                    <tr key={row.label}>
                      <td className="text-muted">{row.label}</td>
                      {view.vendors.map((vendor) => (
                        <Fragment key={vendor.supplierId}>
                          <td>{row.value(vendor)}</td>
                        </Fragment>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className={styles.section}>
          <div className={styles.sectionTitle}>Recommendation</div>
          <div>{cs.recommendation || '—'}</div>
        </div>

        {(cs.attachments ?? []).length > 0 && (
          <div className={styles.section}>
            <div className={styles.sectionTitle}>Attachments</div>
            <QuotationAttachmentList
              attachments={cs.attachments}
              downloadEndpoint={API.DOWNLOAD_COMPARATIVE_STATEMENT_ATTACHMENT}
            />
          </div>
        )}

        {(isRejected || isApproved) && (
          <div
            className={`${styles.notice} ${
              isRejected ? styles.notice_red : styles.notice_green
            }`}>
            <b>{decidedLine}</b>
            {cs.approverRemarks && (
              <div className={styles.noticeBody}>{cs.approverRemarks}</div>
            )}
          </div>
        )}

        {isApproved && !cs.isPoCreated && (
          <div className={styles.poBar}>
            <span>
              A purchase order will be created for {awardedNames} and sent
              automatically.
            </span>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleSendPo}
              disabled={busy}>
              <MdSend size={14} className="me-1" />
              SEND PO
            </Button>
          </div>
        )}

        {isApproved && cs.isPoCreated && (
          <div className={styles.section}>
            <div className={styles.sectionTitle}>Purchase Orders Sent</div>
            <div className="text-muted">
              Purchase order(s) created
              {cs.poCreatedDate
                ? ` on ${formatViewDate(cs.poCreatedDate)}`
                : ''}
              .
            </div>
          </div>
        )}
      </div>

      {isPending && (
        <div className={`card-body pt-0 ${styles.content} ${layout.page}`}>
          <h6 className="mb-0">Approver remarks</h6>
          <small className="text-muted">(required to reject)</small>
          <textarea
            className="form-control mt-2"
            rows={3}
            placeholder="Add a note for the purchase team"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
          />
          <div className="d-flex justify-content-center gap-3 mt-3">
            <Button
              type="button"
              variant="danger"
              onClick={() => decide(4)}
              disabled={busy}>
              Reject
            </Button>
            <Button
              type="button"
              variant="success"
              onClick={() => decide(3)}
              disabled={busy}>
              Approve
            </Button>
          </div>
        </div>
      )}
    </>
  );
};

const ComparativeStatementView = () => {
  const location = useLocation();
  const csId = location.state?.id ?? location.state?.data?.id;

  const { MOTHER_MENU, ACTIVE_MENU, VIEW } =
    BREADCRUMB_TEXT.comparativeStatement;

  const {
    data: csRes,
    isLoading,
    refetch
  } = useGET(
    `${API.GET_COMPARATIVE_STATEMENT}/${csId}`,
    null,
    Boolean(csId),
    // Always the server's current copy (it changes on approve / send PO).
    true
  );
  const CS = csRes?.data;

  // Vendors, terms and every vendor's rates come from the RFQ's comparison.
  const { data: comparisonRes, isError: comparisonFailed } = useGET(
    `${API.GET_COMPARISON}/${CS?.rfqId}`,
    null,
    Boolean(CS?.rfqId),
    true
  );

  const waiting =
    Boolean(csId) &&
    (isLoading || !CS || (!comparisonRes && !comparisonFailed));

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
            {!csId ? (
              <div className="card-body">
                Open a comparative statement from the list.
              </div>
            ) : waiting ? (
              <div className="card-body">Loading...</div>
            ) : (
              <ComparativeStatementViewBody
                cs={CS}
                comparison={comparisonRes?.data}
                listRow={location.state?.data}
                refetch={refetch}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ComparativeStatementView;
