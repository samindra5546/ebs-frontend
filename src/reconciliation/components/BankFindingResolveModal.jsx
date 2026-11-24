// --- third-party packages ---
import { useEffect, useRef, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import CreatedVoucherNo from '@reconciliation/components/CreatedVoucherNo';
import ResolveFailureAlert from '@reconciliation/components/ResolveFailureAlert';
import SettlementAccountField from '@reconciliation/components/SettlementAccountField';
import usePost from '@reconciliation/hooks/use-post.hook';
import { createdVouchersAlert } from '@reconciliation/Utils/alerts';
import {
  FINDING_ACTION,
  lineReferenceOf,
  sharedReferenceOf
} from '@reconciliation/Utils/bankReconLines';
import { toFailureDetails } from '@reconciliation/Utils/failureDetails';
import {
  RESOLVE_PANEL_STYLE,
  RESOLVE_TEXT_MAX,
  SETTLEMENT_ACCOUNT_DEFAULTS,
  SETTLEMENT_ACCOUNT_SCHEMA,
  settlementAccountPayload,
  trimmedText
} from '@reconciliation/Utils/resolveForm';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import { notifySuccess } from '@accounting/utils/customToast';
import amountFormatter from '@accounting/utils/other-text';

// Both DTOs make the remark optional, and neither user rule says otherwise.
const OPTIONAL_REMARK = trimmedText('Remark', { required: false });

const SCHEMA_BY_ACTION = {
  // CreateVouchers also needs the account to post against (and its sub
  // ledger, when the account is a recon GL).
  [FINDING_ACTION.CREATE_VOUCHERS]: yup.object({
    ...SETTLEMENT_ACCOUNT_SCHEMA,
    remark: OPTIONAL_REMARK
  }),
  [FINDING_ACTION.MARK_AWAITING]: yup.object({ remark: OPTIONAL_REMARK }),
  [FINDING_ACTION.MARK_AWAITING_BULK]: yup.object({ remark: OPTIONAL_REMARK }),
  // Mark as Open Item restored 2026-10-12 (user) - commented out 2026-10-10.
  [FINDING_ACTION.MARK_OPEN_ITEM]: yup.object({ remark: OPTIONAL_REMARK }),
  [FINDING_ACTION.MARK_OPEN_ITEM_BULK]: yup.object({ remark: OPTIONAL_REMARK })
};

const ENDPOINT_BY_ACTION = {
  [FINDING_ACTION.CREATE_VOUCHERS]: API.BANK_RECON_RESOLVE_CREATE_VOUCHERS,
  [FINDING_ACTION.MARK_AWAITING]: API.BANK_RECON_RESOLVE_MARK_AWAITING,
  [FINDING_ACTION.MARK_AWAITING_BULK]:
    API.BANK_RECON_RESOLVE_MARK_AWAITING_BULK,
  [FINDING_ACTION.MARK_OPEN_ITEM]: API.BANK_RECON_RESOLVE_MARK_OPEN_ITEM,
  [FINDING_ACTION.MARK_OPEN_ITEM_BULK]:
    API.BANK_RECON_RESOLVE_MARK_OPEN_ITEM_BULK
};

/**
 * The bulk marks - one request for every ticked line, `{ runLineIds,
 * remark? }` (Swagger's ResolveLinesRequestDto). Their title and button add
 * the line count at render.
 */
const BULK_MARK_ACTIONS = new Set([
  FINDING_ACTION.MARK_AWAITING_BULK,
  FINDING_ACTION.MARK_OPEN_ITEM_BULK
]);

/**
 * Words for the actions without a per-line answer; Create Vouchers builds its
 * own. A bulk action's title and button get the line count added at render.
 */
const COPY_BY_ACTION = {
  [FINDING_ACTION.MARK_AWAITING]: {
    title: 'Mark Awaiting GL Entry',
    submit: 'Mark Awaiting',
    note: "Use this when the line's GL entry is still to be posted. The line is marked as awaiting its GL entry.",
    success: 'The line was marked as awaiting its GL entry',
    failure: 'The line could not be marked as awaiting.'
  },
  [FINDING_ACTION.MARK_AWAITING_BULK]: {
    title: 'Mark Awaiting GL Entry',
    submit: 'Mark Awaiting',
    note: "Use this when these lines' GL entries are still to be posted. Each line is marked as awaiting its GL entry.",
    success: 'The lines were marked as awaiting their GL entries',
    failure: 'The lines could not be marked as awaiting.'
  },
  // Mark as Open Item restored 2026-10-12 (user) - commented out 2026-10-10.
  // Worded "Carried Item" since 2026-10-15 (user) - the line moves to the
  // Carried Items tab. Still MarkOpenItem / MarkOpenItemBulk underneath.
  [FINDING_ACTION.MARK_OPEN_ITEM]: {
    title: 'Mark as Carried Item',
    submit: 'Mark as Carried Item',
    note: "Use this when the bank has not shown this GL entry yet and it is expected on next month's statement. It is carried to the next run.",
    success: 'The line was marked as a carried item',
    failure: 'The line could not be marked as a carried item.'
  },
  [FINDING_ACTION.MARK_OPEN_ITEM_BULK]: {
    title: 'Mark as Carried Items',
    submit: 'Mark as Carried Items',
    note: "Use this when the bank has not shown these GL entries yet and they are expected on next month's statement. Each one is carried to the next run.",
    success: 'The lines were marked as carried items',
    failure: 'The lines could not be marked as carried items.'
  }
};

/** Lines taller than this scroll inside the list instead of the modal. */
const LINE_LIST_STYLE = {
  maxHeight: '16rem',
  overflowY: 'auto',
  overflowX: 'hidden'
};

/** A line whose voucher now exists - the green the run lists use. */
const CREATED_LINE_STYLE = {
  ...RESOLVE_PANEL_STYLE,
  backgroundColor: 'color-mix(in srgb, var(--success) 15%, transparent)'
};

/** A line the backend refused - its reason is printed under it. */
const FAILED_LINE_STYLE = {
  ...RESOLVE_PANEL_STYLE,
  borderColor: 'var(--danger)'
};

/**
 * CreateVouchers answers PER LINE: `data` holds one entry per requested line,
 * `{ runLineId, created, createdVoucherId, createdVoucherNo, message, ... }` -
 * seen on a 400 (2026-10-08: "0 of 2 created. The rest are listed with the
 * reason.", each entry's message "A transaction cannot be settled against the
 * bank account itself."), and read the same way from a 200, where some lines
 * may have been created and others not. On that 400 the entries' `rowOrder` /
 * `amount` came back 0, so they are matched to this screen's lines on
 * `runLineId` alone. A created entry carries `createdVoucherNo`
 * ("2445-09-26-JE-100", 2026-10-10), shown for the user to copy.
 */
const toLineResults = (data) =>
  new Map(
    (Array.isArray(data) ? data : [])
      .filter((entry) => entry?.runLineId)
      .map((entry) => [
        entry.runLineId,
        {
          created: Boolean(entry.created),
          voucherNo: entry?.createdVoucherNo ?? '',
          message: entry?.message ?? ''
        }
      ])
  );

const toNumber = (value) => {
  const number = parseFloat(value);
  return Number.isNaN(number) ? 0 : number;
};

/**
 * Withdrawal or deposit, read off the statement columns (a bank line fills
 * exactly one of them) rather than the Direction enum's ints.
 */
export const lineSide = (line) => {
  const debit = toNumber(line?.bankDebitAmount);
  return debit > 0
    ? { label: line?.directionName || 'Withdrawal', amount: debit }
    : {
        label: line?.directionName || 'Deposit',
        amount: toNumber(line?.bankCreditAmount) || toNumber(line?.amount)
      };
};

/**
 * A GL-side line: no statement row at all, only the GL entry the bank has not
 * shown yet (its `rowOrder` is a position AFTER the statement, so it is not
 * shown).
 */
export const isGlOnlyLine = (line) =>
  !line?.bankTransactionDate && !line?.bankDescription;

/**
 * A refused bulk mark's per-line reasons, IF it answers like CreateVouchers -
 * `data` as `[{ runLineId, message, ... }]`. Neither MarkAwaitingBulk's nor
 * MarkOpenItemBulk's answer has been seen (2026-10-12), so this only adds to
 * the generic reading: each entry with a message becomes "Row N: message"
 * (or "<voucher no.>: message" for a GL entry), named by this screen's line.
 */
const perLineReasons = (data, lines) =>
  (Array.isArray(data) ? data : [])
    .filter((entry) => entry?.runLineId && entry?.message)
    .map((entry) => {
      const line = lines.find((item) => item.id === entry.runLineId);
      const name = isGlOnlyLine(line)
        ? line?.glLines?.[0]?.transNo
        : line?.rowOrder != null && `Row ${line.rowOrder}`;
      return name ? `${name}: ${entry.message}` : String(entry.message);
    });

/** The heading over the modal's line list. */
const linesHeading = (lines) => {
  const isSeveral = lines.length > 1;
  if (lines.every(isGlOnlyLine)) return isSeveral ? 'GL entries' : 'GL entry';
  return isSeveral ? 'Bank lines' : 'Bank line';
};

/**
 * A GL-side line: voucher no. and date, amount and side, its narration.
 * `copyVoucherNo` puts a copy button beside the voucher no. (user,
 * 2026-10-28) - for the line a modal is about, not for the tickable rows of a
 * pick list, where a button would sit inside the clickable row.
 */
const GlLineSummary = ({ line, copyVoucherNo = false }) => {
  const gl = (Array.isArray(line?.glLines) ? line.glLines : [])[0] ?? null;
  const date = dateFormatter(line?.lineDate ?? gl?.transDate);

  return (
    <>
      <div className="d-flex justify-content-between gap-2">
        {copyVoucherNo && gl?.transNo ? (
          <span className="fs-12 text-muted d-inline-flex flex-wrap align-items-center gap-1">
            <CreatedVoucherNo voucherNo={gl.transNo} showLabel={false} />
            {date && <span>· {date}</span>}
          </span>
        ) : (
          <span className="fs-12 text-muted">
            {[gl?.transNo, date].filter(Boolean).join(' · ')}
          </span>
        )}
        <span className="fw-semibold text-nowrap">
          {amountFormatter(line?.amount)}
          <span className="text-muted fw-normal ms-1">
            {line?.directionName}
          </span>
        </span>
      </div>
      <div className="fs-12 text-break">
        {gl?.genParticular ?? gl?.accountParticular}
      </div>
      {line?.normalizedReference && (
        <div className="fs-12 text-muted text-break">
          Ref. {line.normalizedReference}
        </div>
      )}
    </>
  );
};

/**
 * Which line a voucher in the success dialog is for: its row, reference and
 * amount - read off this screen's line, not the answer's entry, whose
 * `rowOrder` / `amount` can come back 0.
 */
const voucherLineDetail = (line) =>
  isGlOnlyLine(line)
    ? ''
    : [
        line?.rowOrder != null ? `Row ${line.rowOrder}` : '',
        line?.bankReference ? `Ref. ${line.bankReference}` : '',
        amountFormatter(lineSide(line).amount)
      ]
        .filter(Boolean)
        .join(' · ');

/** One bank line: row, date, amount and side, then its description. */
export const LineSummary = ({ line, copyVoucherNo = false }) => {
  if (isGlOnlyLine(line))
    return <GlLineSummary line={line} copyVoucherNo={copyVoucherNo} />;

  const side = lineSide(line);

  return (
    <>
      <div className="d-flex justify-content-between gap-2">
        <span className="fs-12 text-muted">
          {[
            line?.rowOrder != null ? `Row ${line.rowOrder}` : '',
            dateFormatter(line?.bankTransactionDate)
          ]
            .filter(Boolean)
            .join(' · ')}
        </span>
        <span className="fw-semibold text-nowrap">
          {amountFormatter(side.amount)}
          <span className="text-muted fw-normal ms-1">{side.label}</span>
        </span>
      </div>
      <div className="fs-12 text-break">{line?.bankDescription}</div>
      {line?.bankReference && (
        <div className="fs-12 text-muted text-break">
          Ref. {line.bankReference}
        </div>
      )}
    </>
  );
};

/**
 * GL entries' totals per direction, by the line's own Direction name - a
 * GL-only line has no statement Debit/Credit to read, only `amount`.
 */
const glTotalsByDirection = (lines) =>
  [
    ...lines
      .reduce((totals, line) => {
        const label = line?.directionName || 'Amount';
        totals.set(label, (totals.get(label) ?? 0) + toNumber(line?.amount));
        return totals;
      }, new Map())
      .entries()
  ].filter(([, amount]) => amount > 0);

/** How many lines, and how much in and out - the size of what is posted. */
const LineTotals = ({ lines }) => {
  if (lines.every(isGlOnlyLine)) {
    return (
      <div className="d-flex flex-wrap gap-3 fs-12 mt-2">
        <span>
          <span className="fw-semibold">{lines.length}</span> GL entries
        </span>
        {glTotalsByDirection(lines).map(([label, amount]) => (
          <span key={label}>
            {label}:{' '}
            <span className="fw-semibold">{amountFormatter(amount)}</span>
          </span>
        ))}
      </div>
    );
  }

  const totals = lines.reduce(
    (sum, line) => ({
      withdrawals: sum.withdrawals + toNumber(line?.bankDebitAmount),
      deposits: sum.deposits + toNumber(line?.bankCreditAmount)
    }),
    { withdrawals: 0, deposits: 0 }
  );

  return (
    <div className="d-flex flex-wrap gap-3 fs-12 mt-2">
      <span>
        <span className="fw-semibold">{lines.length}</span> lines
      </span>
      {totals.deposits > 0 && (
        <span>
          Deposits:{' '}
          <span className="fw-semibold">
            {amountFormatter(totals.deposits)}
          </span>
        </span>
      )}
      {totals.withdrawals > 0 && (
        <span>
          Withdrawals:{' '}
          <span className="fw-semibold">
            {amountFormatter(totals.withdrawals)}
          </span>
        </span>
      )}
    </div>
  );
};

/**
 * Resolves findings. Bank-side - statement lines with no GL entry:
 *   CreateVouchers - one line or several (`lines`), posted against a
 *                    settlement account the user picks;
 *   MarkAwaiting   - one line, whose GL entry is still to come;
 *   MarkAwaitingBulk - the same for several ticked lines at once.
 * GL-side - GL entries the statement has not shown yet:
 *   MarkOpenItem     - one line, expected on next month's statement;
 *   MarkOpenItemBulk - the same for several ticked lines at once.
 *   (Restored 2026-10-12, user - commented out 2026-10-10 as deprecated.)
 *
 * Mounted only while open, so every opening starts from a clean form. A
 * refusal is shown inside it (ResolveFailureAlert).
 */
const BankFindingResolveModal = ({
  lines = [],
  action,
  // The run record - its bank account scopes the settlement accounts the
  // vouchers can post against.
  run,
  onClose,
  // Called with the resolved line ids - possibly none - after ANY answer, so
  // the run is refreshed even on a refusal (see onError).
  onResolved
}) => {
  const isCreateVouchers = action === FINDING_ACTION.CREATE_VOUCHERS;
  const isBulkMark = BULK_MARK_ACTIONS.has(action);
  const isSeveral = lines.length > 1;

  const {
    control,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(SCHEMA_BY_ACTION[action]),
    // suggestedGlLineId: the account suggestion, display only - never sent.
    defaultValues: {
      ...SETTLEMENT_ACCOUNT_DEFAULTS,
      suggestedGlLineId: '',
      remark: ''
    }
  });

  /**
   * Every Create Voucher offers account suggestions from the GL lines under
   * the line's reference (user, 2026-11-24). Several lines post against ONE
   * account, so only when they all carry the same reference.
   */
  const suggestionReference = isCreateVouchers
    ? sharedReferenceOf(lines)
    : null;
  const referencesDiffer =
    isSeveral &&
    !suggestionReference &&
    lines.some((line) => lineReferenceOf(line));

  const [failure, setFailure] = useState(null);

  /**
   * CreateVouchers' per-line answer, by line id: `{ created, message }`. A
   * ref mirrors it so the request callbacks always read the latest.
   */
  const [lineResults, setLineResults] = useState(() => new Map());
  const lineResultsRef = useRef(lineResults);
  const updateLineResults = (next) => {
    lineResultsRef.current = next;
    setLineResults(next);
  };

  /** The lines with no voucher yet - the only ones a request may carry. */
  const linesWithoutVoucher = () =>
    lines.filter((line) => !lineResultsRef.current.get(line.id)?.created);

  const createdCount = lines.filter(
    (line) => lineResults.get(line.id)?.created
  ).length;
  const remainingCount = lines.length - createdCount;

  const copy = COPY_BY_ACTION[action];

  const successMessage = isCreateVouchers
    ? `Voucher${isSeveral ? 's' : ''} created`
    : copy?.success;

  /**
   * Every line has its voucher: the success dialog lists each voucher number
   * to copy (user, 2026-10-10) - including those created by an earlier,
   * partly refused attempt in this modal. Opened a beat after the modal
   * closes, so the closing modal cannot pull focus back from it (the voucher
   * screens wait the same 100ms). A toast when the answer carried no numbers.
   */
  const announceVouchers = (message, results) => {
    const vouchers = lines
      .map((line) => ({
        voucherNo: results.get(line.id)?.voucherNo,
        detail: voucherLineDetail(line)
      }))
      .filter((voucher) => voucher.voucherNo);

    if (!vouchers.length) {
      notifySuccess(message || successMessage);
      return;
    }
    setTimeout(
      () =>
        createdVouchersAlert({ title: message || successMessage, vouchers }),
      100
    );
  };

  /**
   * Applies a per-line answer. Lines whose voucher now exists are reported
   * out straight away - the run refreshes and they leave the selection - and
   * are never sent again, since that would post a second voucher. The modal
   * closes only once every line has its voucher; until then the refused lines
   * stay on screen with their reasons, ready to retry.
   *
   * @returns false when the answer carried no per-line entries.
   */
  const applyLineResults = (message, data) => {
    const results = toLineResults(data);
    if (!results.size) return false;

    const merged = new Map([...lineResultsRef.current, ...results]);
    updateLineResults(merged);

    const newlyCreated = [...results]
      .filter(([, result]) => result.created)
      .map(([id]) => id);
    // Even when none was created: a refused line may have been resolved
    // already, and only a refresh takes its stale row off the screen.
    onResolved?.(newlyCreated);

    const remaining = lines.filter((line) => !merged.get(line.id)?.created);
    if (!remaining.length) {
      onClose();
      announceVouchers(message, merged);
      return true;
    }

    setFailure({
      message:
        message ||
        `${lines.length - remaining.length} of ${lines.length} created.`,
      failures: [],
      warnings: [],
      perLine: true
    });
    return true;
  };

  const onSuccess = (message, data) => {
    if (isCreateVouchers && applyLineResults(message, data)) return;
    notifySuccess(message || successMessage);
    onResolved?.(linesWithoutVoucher().map((line) => line.id));
    onClose();
  };

  const onError = (error) => {
    const body = error?.response?.data;
    if (isCreateVouchers && applyLineResults(body?.message, body?.data)) {
      return;
    }
    const details = toFailureDetails(body);
    if (isBulkMark) {
      details.failures = [
        ...details.failures,
        ...perLineReasons(body?.data, lines)
      ];
    }
    setFailure(details);
    // A refusal such as "That line has already been resolved." means the
    // screen is stale - refresh the run so the row shows its real state.
    onResolved?.([]);
  };

  const { mutate: resolve, isLoading: saving } = usePost(
    ENDPOINT_BY_ACTION[action],
    onSuccess,
    onError
  );

  const lineListRef = useRef(null);

  // The list scrolls past a few lines - bring the first refused one into view.
  useEffect(() => {
    lineListRef.current
      ?.querySelector('[data-line-state="failed"]')
      ?.scrollIntoView({ block: 'nearest' });
  }, [lineResults]);

  /** Exactly the keys each DTO declares - they reject anything else. */
  const onSubmit = (values) => {
    setFailure(null);
    const remark = values.remark?.trim();
    const remarkField = remark ? { remark } : {};

    if (isCreateVouchers) {
      const pending = linesWithoutVoucher();
      // A refused line's old reason would be stale once it is re-sent.
      updateLineResults(
        new Map(
          [...lineResultsRef.current].filter(([, result]) => result.created)
        )
      );
      resolve({
        runLineIds: pending.map((line) => line.id),
        ...settlementAccountPayload(values),
        ...remarkField
      });
      return;
    }

    if (isBulkMark) {
      resolve({ runLineIds: lines.map((line) => line.id), ...remarkField });
      return;
    }

    resolve({ runLineId: lines[0]?.id, ...remarkField });
  };

  let title = copy?.title;
  let submitLabel = saving ? 'Saving...' : copy?.submit;
  if (isCreateVouchers) {
    title = isSeveral
      ? `Create Vouchers - ${lines.length} lines`
      : 'Create Voucher';
    submitLabel = saving
      ? 'Creating...'
      : `Create Voucher${isSeveral ? 's' : ''}`;
    // Some vouchers exist already - say that a retry sends only the rest.
    if (!saving && createdCount > 0) {
      submitLabel = `Retry ${remainingCount} remaining`;
    }
  }
  if (isBulkMark && isSeveral) {
    title = `${copy?.title} - ${lines.length} lines`;
    if (!saving) submitLabel = `${copy?.submit} (${lines.length})`;
  }

  return (
    <CommonModal
      show={true}
      onClose={saving ? undefined : onClose}
      size="lg"
      title={title}
      showCloseButton={!saving}
      testId="bank-finding-modal">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="mb-3">
          <div className="fs-12 fw-semibold mb-1">{linesHeading(lines)}</div>
          <div
            className="d-flex flex-column gap-1"
            style={isSeveral ? LINE_LIST_STYLE : undefined}
            ref={lineListRef}
            data-testid="bank-finding-lines">
            {lines.map((line) => {
              const result = lineResults.get(line.id);
              let state = 'pending';
              let style = RESOLVE_PANEL_STYLE;
              if (result?.created) {
                state = 'created';
                style = CREATED_LINE_STYLE;
              } else if (result) {
                state = 'failed';
                style = FAILED_LINE_STYLE;
              }

              return (
                <div
                  key={line.id}
                  className="rounded p-2"
                  style={style}
                  data-line-state={state}>
                  <LineSummary line={line} />
                  {state === 'created' && (
                    <div className="d-flex flex-wrap align-items-center gap-2 fs-12 mt-1">
                      <span className="fw-semibold text-success">
                        Voucher created
                      </span>
                      <CreatedVoucherNo voucherNo={result.voucherNo} />
                    </div>
                  )}
                  {state === 'failed' && (
                    // Server text as a React text node - never markup.
                    <div
                      className="fs-12 fw-semibold text-danger mt-1"
                      data-testid="bank-finding-line-error">
                      {result.message || 'The voucher was not created.'}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {isSeveral && <LineTotals lines={lines} />}
        </div>

        <div className="d-flex flex-column gap-3">
          {isCreateVouchers ? (
            <>
              <p className="fs-12 mb-0">
                {isSeveral
                  ? `Vouchers for these ${lines.length} lines will be posted against the account you choose, each for the line's full bank amount.`
                  : "A voucher for the line's full bank amount will be posted against the account you choose."}
              </p>
              {referencesDiffer && (
                <small
                  className="text-muted d-block"
                  data-testid="bank-gl-line-suggestion-mixed">
                  No suggestions from reference - these lines do not all carry
                  the same reference. Choose the account below.
                </small>
              )}
              <SettlementAccountField
                run={run}
                control={control}
                errors={errors}
                setValue={setValue}
                clearErrors={clearErrors}
                disabled={saving}
                suggestFrom={
                  suggestionReference
                    ? { lineId: lines[0].id, reference: suggestionReference }
                    : null
                }
              />
            </>
          ) : (
            <p className="fs-12 mb-0">{copy?.note}</p>
          )}

          <CommonInputFields
            name="remark"
            label="Remark"
            type="textarea"
            rows={3}
            maxLength={RESOLVE_TEXT_MAX}
            placeholder="Add a remark (optional)"
            disabled={saving}
            floatingLabel
            noBottomMargin
            errors={errors}
            control={control}
          />
        </div>

        <ResolveFailureAlert
          failure={failure}
          fallback={
            isCreateVouchers
              ? 'The voucher could not be created.'
              : copy?.failure
          }
          note={
            failure?.perLine
              ? `The reason is shown under each line.${createdCount > 0 ? ' A retry sends only the lines not created yet.' : ''}`
              : null
          }
        />

        <div className="d-flex justify-content-end gap-2 mt-3">
          <Button
            type="button"
            variant="outline-secondary"
            disabled={saving}
            onClick={onClose}>
            {/* Not "Cancel" once vouchers exist - closing undoes nothing. */}
            {createdCount > 0 ? 'Close' : 'Cancel'}
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={saving}
            data-testid="bank-finding-submit">
            {submitLabel}
          </Button>
        </div>
      </form>
    </CommonModal>
  );
};

export default BankFindingResolveModal;
