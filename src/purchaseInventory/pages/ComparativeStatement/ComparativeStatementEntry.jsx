// --- third-party packages ---
import { Fragment, useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { MdPrint } from 'react-icons/md';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useGET from '@purchaseInventory/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';
import { toNumber } from '@purchaseInventory/Utils/documentFormHelpers';
import purchaseInventoryAxiosInstance from '@purchaseInventory/Utils/purchaseInventoryAxiosInstance';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import amountFormatter from '@accounting/utils/other-text';
import { printNode } from '@accounting/utils/printNode';

// --- local ---
import {
  PRINT_PAGE_STYLE,
  SELECTION_MODE,
  buildComparativeStatementPayload,
  buildSavedSelection,
  buildPrintHtml,
  canAwardWholeOrder,
  findOffer,
  getTermRows,
  isVendorSelectable,
  pickLowestPerLine,
  rankVendors,
  selectWholeOrder,
  summariseSelection
} from './comparativeStatementEntry.constants';
import { isAwaitingApproval } from './comparativeStatementSetup.constants';
import styles from './ComparativeStatementEntry.module.css';

const money = (value) => amountFormatter(toNumber(value));

const todayLabel = () =>
  new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

const ComparativeStatementForm = ({ info, listRow, savedCs }) => {
  const navigate = useNavigate();

  const vendors = info?.vendors ?? [];
  const lines = info?.lines ?? [];
  const currency = info?.currencyCode;

  // Editing a draft starts from what was saved; a new statement starts empty.
  const [mode, setMode] = useState(
    savedCs?.selectionMode ?? SELECTION_MODE.VENDOR
  );
  // { [rfqItemId]: offer } - the offer each line is awarded to.
  const [selection, setSelection] = useState(() =>
    savedCs ? buildSavedSelection(savedCs, info) : {}
  );
  const [recommendation, setRecommendation] = useState(
    savedCs?.recommendation ?? ''
  );
  const [saving, setSaving] = useState(false);

  const ranks = useMemo(() => rankVendors([...vendors]), [vendors]);
  const termRows = useMemo(() => getTermRows(currency), [currency]);
  const summary = summariseSelection(selection);

  const csNo = info?.existingCsNo || listRow?.csNo || '—';
  const prNo = listRow?.requisitionNos || '—';
  const statusName = savedCs?.statusName || listRow?.statusName || 'Pending';
  const submittedCount = vendors.filter(isVendorSelectable).length;

  // A CS that can't be created (and has none yet) is read-only.
  const blocked = !info?.canCreateCs && !info?.existingCsId;
  // Reject only makes sense for a statement that is waiting for a decision.
  const canReject =
    Boolean(info?.existingCsId) && isAwaitingApproval(listRow?.statusName);

  // Changing the mode starts the selection over: a per-vendor award and a
  // per-line one are different shapes.
  const handleModeChange = (next) => {
    if (next === mode) return;
    setMode(next);
    setSelection({});
  };

  const selectedVendorId =
    mode === SELECTION_MODE.VENDOR
      ? Object.values(selection)[0]?.supplierId
      : null;

  const handleSelectVendor = (vendor) =>
    setSelection(
      selectedVendorId === vendor.supplierId
        ? {}
        : selectWholeOrder(vendor, lines)
    );

  const handlePickOffer = (line, offer) =>
    setSelection((prev) => ({ ...prev, [line.rfqItemId]: offer }));

  const handlePickLowest = () => {
    if (mode === SELECTION_MODE.PRODUCT) {
      setSelection(pickLowestPerLine(lines, vendors));
      return;
    }
    const lowest = vendors.find(
      (v) => v.isLowestTotal && canAwardWholeOrder(v, lines)
    );
    if (!lowest) {
      notifyError('The lowest vendor did not quote every item');
      return;
    }
    setSelection(selectWholeOrder(lowest, lines));
  };

  const handleClear = () => setSelection({});

  // ---- save / submit: Add for a new CS, Update once one exists ----
  const saveStatement = async (submit) => {
    if (summary.items === 0) {
      notifyError('Select a vendor before saving');
      return;
    }
    if (submit && summary.items < lines.length) {
      notifyError('Select a vendor for every item before submitting');
      return;
    }

    setSaving(true);
    try {
      const body = buildComparativeStatementPayload({
        info,
        selectionMode: mode,
        selection,
        recommendation,
        submit
      });
      if (info.existingCsId)
        await purchaseInventoryAxiosInstance.put(
          API.UPDATE_COMPARATIVE_STATEMENT,
          body
        );
      else
        await purchaseInventoryAxiosInstance.post(
          API.ADD_COMPARATIVE_STATEMENT,
          body
        );
    } catch (error) {
      setSaving(false);
      notifyError(
        error?.response?.data?.message ||
          (submit
            ? 'Failed to submit comparative statement'
            : 'Failed to save comparative statement')
      );
      return;
    }

    setSaving(false);
    notifySuccess(
      submit
        ? 'Comparative statement submitted for approval'
        : 'Comparative statement saved successfully'
    );
    navigate(-1);
  };

  const handleReject = async () => {
    if (!recommendation.trim()) {
      notifyError('Enter the reason in Recommendation before rejecting');
      return;
    }
    setSaving(true);
    try {
      await purchaseInventoryAxiosInstance.post(
        `${API.CHANGE_STATUS_COMPARATIVE_STATEMENT}/${info.existingCsId}`,
        { status: 4, remarks: recommendation.trim() }
      );
    } catch (error) {
      setSaving(false);
      notifyError(
        error?.response?.data?.message ||
          'Failed to reject comparative statement'
      );
      return;
    }
    setSaving(false);
    notifySuccess('Comparative statement rejected');
    navigate(-1);
  };

  const handlePrint = () => {
    // printNode copies a node's markup into a clean frame, so the sheet is
    // built as a detached element (none of the app's CSS reaches the print).
    const sheet = document.createElement('div');
    sheet.innerHTML = buildPrintHtml({
      info,
      vendors,
      ranks,
      selection,
      recommendation,
      csNo,
      prNo
    });
    printNode(sheet, {
      pageStyle: PRINT_PAGE_STYLE,
      title: `Comparative Statement ${info?.rfqNo ?? ''}`
    });
  };

  const isPickMode = mode === SELECTION_MODE.PRODUCT;

  return (
    <>
      <div className="card-header d-flex flex-wrap justify-content-between align-items-start gap-2">
        <div>
          <h4 className="card-title mb-1">
            Comparative Statement
            <span className={styles.statusPill}>{statusName}</span>
          </h4>
          <div className={styles.subline}>
            {[
              csNo,
              info?.rfqNo,
              prNo,
              info?.rfqSubject,
              `${submittedCount} of ${vendors.length} vendors`
            ]
              .filter(Boolean)
              .join(' · ')}
          </div>
        </div>
        <Button
          type="button"
          variant="outline-secondary"
          size="sm"
          onClick={handlePrint}>
          <MdPrint size={16} className="me-1" />
          Print
        </Button>
      </div>

      <div className="card-body">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h5 className="mb-0">Purchase Comparison Statement</h5>
          <div className={styles.meta}>
            <span>
              <b>Ref:</b> {info?.rfqNo}
            </span>
            <span>
              <b>Date:</b> {todayLabel()}
            </span>
            <span>
              <b>PR:</b> {prNo}
            </span>
            <span>
              <b>Vendors:</b> {submittedCount} of {vendors.length} vendors
            </span>
          </div>
        </div>

        {blocked && (
          <div className="alert alert-warning py-2">
            {info?.cannotCreateReason ||
              'A comparative statement cannot be prepared for this RFQ yet.'}
          </div>
        )}

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div className={`btn-group ${styles.modeSwitch}`}>
            <Button
              type="button"
              size="sm"
              variant={!isPickMode ? 'success' : 'outline-secondary'}
              onClick={() => handleModeChange(SELECTION_MODE.VENDOR)}>
              {!isPickMode && '✓ '}Select Vendor
            </Button>
            <Button
              type="button"
              size="sm"
              variant={isPickMode ? 'success' : 'outline-secondary'}
              onClick={() => handleModeChange(SELECTION_MODE.PRODUCT)}>
              {isPickMode && '✓ '}Select Product
            </Button>
          </div>
          <div className="d-flex align-items-center gap-3">
            <span className={styles.hint}>
              {isPickMode
                ? "Click a vendor's price on each row to award that item"
                : 'Award the whole order to one vendor'}
            </span>
            <Button
              type="button"
              variant="link"
              size="sm"
              className="p-0 text-success"
              onClick={handlePickLowest}
              disabled={blocked}>
              Pick lowest
            </Button>
            <Button
              type="button"
              variant="link"
              size="sm"
              className="p-0 text-secondary"
              onClick={handleClear}>
              Clear
            </Button>
          </div>
        </div>

        <div className="table-responsive">
          <table className={styles.grid}>
            <thead>
              <tr>
                <th rowSpan={2}>S#</th>
                <th rowSpan={2}>Product</th>
                <th rowSpan={2}>UOM</th>
                {vendors.map((vendor) => {
                  const rank = ranks[vendor.supplierId];
                  const suggested = vendor.isLowestTotal;
                  return (
                    <th
                      key={vendor.supplierId}
                      colSpan={3}
                      className={`${suggested ? styles.suggested : ''} ${
                        isVendorSelectable(vendor) ? '' : styles.muted
                      }`}>
                      <div>{vendor.supplierName}</div>
                      <div className={styles.vendorSub}>
                        {vendor.quotationNo}
                        {rank ? ` · L${rank}` : ' · Not submitted'}
                      </div>
                      {suggested && (
                        <span className={styles.badge}>▲ Suggested</span>
                      )}
                    </th>
                  );
                })}
              </tr>
              <tr className={styles.subHead}>
                {vendors.map((vendor) => (
                  <Fragment key={vendor.supplierId}>
                    <th>Qty</th>
                    <th>Rate</th>
                    <th>Amount</th>
                  </Fragment>
                ))}
              </tr>
            </thead>
            <tbody>
              {lines.map((line) => (
                <tr key={line.rfqItemId}>
                  <td className={styles.ctr}>{line.slNo}</td>
                  <td>
                    <b>{line.productName}</b>
                  </td>
                  <td className={styles.ctr}>{line.uomName}</td>
                  {vendors.map((vendor) => {
                    const offer = findOffer(line, vendor.supplierId);
                    const muted = isVendorSelectable(vendor)
                      ? ''
                      : styles.muted;
                    const lowestCol = vendor.isLowestTotal
                      ? styles.lowestCol
                      : '';
                    if (!offer)
                      return (
                        <td
                          key={vendor.supplierId}
                          colSpan={3}
                          className={`${styles.ctr} ${muted} ${lowestCol}`}>
                          —
                        </td>
                      );
                    const awarded =
                      selection[line.rfqItemId]?.quotationItemId ===
                      offer.quotationItemId;
                    const canPick =
                      isPickMode && isVendorSelectable(vendor) && !blocked;
                    return (
                      <Fragment key={vendor.supplierId}>
                        <td className={`${styles.num} ${muted} ${lowestCol}`}>
                          {money(offer.quantity)}
                        </td>
                        <td
                          className={`${styles.num} ${muted} ${lowestCol} ${
                            offer.isLowest ? styles.lowestRate : ''
                          }`}>
                          {money(offer.unitPrice)}
                        </td>
                        <td
                          className={`${styles.num} ${muted} ${lowestCol} ${
                            awarded ? styles.awarded : ''
                          } ${canPick ? styles.pickCell : ''}`}
                          onClick={
                            canPick
                              ? () => handlePickOffer(line, offer)
                              : undefined
                          }>
                          {isPickMode && (
                            <input
                              type="radio"
                              name={`pick-${line.rfqItemId}`}
                              checked={awarded}
                              disabled={!canPick}
                              onChange={() => handlePickOffer(line, offer)}
                              aria-label={`Award ${line.productName} to ${vendor.supplierName}`}
                            />
                          )}
                          {money(offer.amount)}
                        </td>
                      </Fragment>
                    );
                  })}
                </tr>
              ))}

              <tr>
                <td colSpan={3} className={`${styles.ctr} fw-bold`}>
                  Total
                </td>
                {vendors.map((vendor) => {
                  const whole = canAwardWholeOrder(vendor, lines);
                  const chosen = selectedVendorId === vendor.supplierId;
                  const cls = `${vendor.isLowestTotal ? styles.lowestCol : ''} ${
                    isVendorSelectable(vendor) ? '' : styles.muted
                  }`;
                  const itemsWon = Object.values(selection).filter(
                    (o) => o.supplierId === vendor.supplierId
                  ).length;
                  return (
                    <Fragment key={vendor.supplierId}>
                      <td className={`${styles.ctr} fw-bold ${cls}`}>
                        {currency}
                      </td>
                      <td className={`${styles.num} fw-bold ${cls}`}>
                        {money(vendor.totalAmount)}
                      </td>
                      <td className={`${styles.ctr} ${cls}`}>
                        {isPickMode ? (
                          <small className="text-muted">
                            {itemsWon} / {lines.length} items
                          </small>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            variant={chosen ? 'success' : 'outline-success'}
                            disabled={!whole || blocked}
                            title={
                              whole
                                ? undefined
                                : 'This vendor did not submit a quote for every item'
                            }
                            onClick={() => handleSelectVendor(vendor)}>
                            {chosen ? '✓ Selected' : 'Select'}
                          </Button>
                        )}
                      </td>
                    </Fragment>
                  );
                })}
              </tr>

              {/* Net Total = the quoted total after the vendor's VAT / AIT /
                  delivery and transport charges. The lowest-total marker
                  follows it, since that is what the vendor really costs. */}
              <tr>
                <td colSpan={3} className={`${styles.ctr} fw-bold`}>
                  Net Total
                </td>
                {vendors.map((vendor) => {
                  const cls = `${vendor.isLowestTotal ? styles.lowestCol : ''} ${
                    isVendorSelectable(vendor) ? '' : styles.muted
                  }`;
                  return (
                    <Fragment key={vendor.supplierId}>
                      <td className={`${styles.ctr} fw-bold ${cls}`}>
                        {currency}
                      </td>
                      <td
                        colSpan={2}
                        className={`${styles.num} fw-bold ${cls}`}>
                        {money(vendor.netTotal)}
                        {vendor.isLowestTotal && ' ▲'}
                      </td>
                    </Fragment>
                  );
                })}
              </tr>

              <tr className={styles.sectionRow}>
                <td colSpan={3 + vendors.length * 3}>Terms &amp; Conditions</td>
              </tr>
              {termRows.map((row) => (
                <tr key={row.label}>
                  <td colSpan={3} className={styles.termLabel}>
                    {row.label}
                  </td>
                  {vendors.map((vendor) => (
                    <td
                      key={vendor.supplierId}
                      colSpan={3}
                      className={`${styles.ctr} ${
                        isVendorSelectable(vendor) ? '' : styles.muted
                      }`}>
                      {row.value(vendor)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className={`${styles.summary} mt-3 mb-0`}>
          Selected: <b>{summary.items}</b> / <b>{lines.length}</b> items ·{' '}
          <b>{summary.vendors}</b> vendor(s) · Total{' '}
          <b className="text-success">
            {currency} {amountFormatter(summary.total)}
          </b>
        </p>
      </div>

      <div className="card-body pt-0">
        <h5>Recommendation</h5>
        <textarea
          className="form-control"
          rows={3}
          placeholder="Reason for selecting the vendor(s)"
          value={recommendation}
          onChange={(e) => setRecommendation(e.target.value)}
          disabled={blocked}
        />
      </div>

      <div className="card-body pt-0 d-flex justify-content-center gap-3">
        {canReject && (
          <Button
            type="button"
            variant="danger"
            onClick={handleReject}
            disabled={saving}>
            Reject
          </Button>
        )}
        <Button
          type="button"
          variant="success"
          onClick={() => saveStatement(false)}
          disabled={saving || blocked}>
          Save
        </Button>
        <Button
          type="button"
          variant="success"
          onClick={() => saveStatement(true)}
          disabled={saving || blocked}>
          Submit for Approval
        </Button>
      </div>
    </>
  );
};

const ComparativeStatementEntry = () => {
  const location = useLocation();
  const rfqId = location.state?.rfqId ?? location.state?.data?.rfqId;
  // Set when a saved (draft) statement is being edited.
  const csId = location.state?.csId;

  const { MOTHER_MENU, ACTIVE_MENU, PREPARE } =
    BREADCRUMB_TEXT.comparativeStatement;

  const { data: comparisonRes, isLoading } = useGET(
    `${API.GET_COMPARISON}/${rfqId}`,
    null,
    Boolean(rfqId),
    // Always the server's current copy: the form starts from it.
    true
  );
  const COMPARISON = comparisonRes?.data;

  const { data: savedRes, isLoading: savedLoading } = useGET(
    `${API.GET_COMPARATIVE_STATEMENT}/${csId}`,
    null,
    Boolean(csId),
    true
  );
  const SAVED = savedRes?.data;

  // The comparison says "no statement yet"; for an edit the saved one is the
  // statement, so Save becomes Update on its id.
  const INFO = useMemo(
    () =>
      COMPARISON && SAVED
        ? { ...COMPARISON, existingCsId: SAVED.id, existingCsNo: SAVED.csNo }
        : COMPARISON,
    [COMPARISON, SAVED]
  );
  const waitingForSaved = Boolean(csId) && (savedLoading || !SAVED);

  return (
    <>
      <AccPageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={ACTIVE_MENU}
        subMenus={[PREPARE]}
        isBack
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            {!rfqId ? (
              <div className="card-body">
                Open a comparative statement from the list.
              </div>
            ) : isLoading || !INFO || waitingForSaved ? (
              <div className="card-body">Loading...</div>
            ) : (
              <ComparativeStatementForm
                info={INFO}
                listRow={location.state?.data}
                savedCs={SAVED}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ComparativeStatementEntry;
