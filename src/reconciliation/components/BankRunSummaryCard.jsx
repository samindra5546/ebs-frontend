// --- third-party packages ---
import { useMemo, useState } from 'react';
import { Collapse } from 'react-bootstrap';
import { MdExpandMore, MdUndo, MdWarningAmber } from 'react-icons/md';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import BankRunCancelButton from '@reconciliation/components/BankRunCancelButton';
import BankRunLogButton from '@reconciliation/components/BankRunLogButton';
import BankRunRerunButton from '@reconciliation/components/BankRunRerunButton';
import RunStatusBar from '@reconciliation/components/RunStatusBar';
import useBankAccountOptions from '@reconciliation/hooks/use-bank-account-options.hook';
import useGET from '@reconciliation/hooks/use-get.hook';
import {
  bankRunIdOf,
  isRunDraft,
  sendBackReasonOf,
  submitBlockedReasonOf
} from '@reconciliation/Utils/bankReconLines';
import { cancelAvailability } from '@reconciliation/Utils/runActions';

// --- other modules ---
import {
  dateFormatter,
  formatDateWithTime12H
} from '@accounting/utilities/acc_dateFormatter';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import styles from './BankRunSummaryCard.module.css';

/** Lookups never change within a session, so never refetch them. */
const ENUM_QUERY_OPTIONS = { staleTime: Infinity, cacheTime: Infinity };

/**
 * `bankRunIdOf` moved to Utils/bankReconLines.js (2026-10-14); re-exported
 * here so existing `from '.../BankRunSummaryCard'` imports keep working.
 */
export { bankRunIdOf };

/**
 * Status badge per `BankReconciliationEnum/RunStatuses` CODE - keyed on the
 * code the enum returns ("PendingApproval"), not the int, so a renumbering on
 * the backend cannot silently recolour a status.
 *
 * Bootstrap's compile-time contextual classes, each paired with an explicit
 * text colour, same as RunSummaryCard's badge - a known background with a
 * known foreground is what a badge needs in both themes.
 */
const STATUS_BADGE_CLASS = {
  // Secondary (the dark navy), not bg-light: a light badge vanished into the
  // summary panel's own light tint.
  Draft: 'bg-secondary text-white',
  PendingApproval: 'bg-warning text-dark',
  Completed: 'bg-success text-white',
  Rejected: 'bg-danger text-white',
  Reopened: 'bg-secondary text-white'
};

/**
 * The line tallies. `accent` is a left border only, never a fill - see the
 * note on RunSummaryCard's STAT_GROUPS for why a solid themed fill with white
 * text fails in the dark variant.
 *
 * NOT SHOWN since 2026-10-10 (user): the tiles are commented out in the
 * render below. The per-bucket counts are already on the line tabs, and the
 * unresolved count moved beside "Reconciliation Lines" (BankRunBucketTabs).
 */
// const COUNT_TILES = [
//   { key: 'matchedCount', label: 'Matched', accent: 'var(--success)' },
//   { key: 'mismatchedCount', label: 'Mismatched', accent: 'var(--danger)' },
//   {
//     key: 'bankSideFindingCount',
//     label: 'Bank-Side Findings',
//     accent: 'var(--warning)'
//   },
//   {
//     key: 'glSideFindingCount',
//     label: 'GL-Side Findings',
//     accent: 'var(--warning)'
//   },
//   { key: 'awaitingCount', label: 'Awaiting', accent: 'var(--info)' },
//   { key: 'unresolvedCount', label: 'Unresolved', accent: 'var(--danger)' }
// ];

/**
 * The reconciliation itself: each side's closing balance, adjusted by the
 * items the other side has not recorded yet, down to a comparable figure.
 *
 * The adjusted totals are the BACKEND's (`adjustedBankBalance`,
 * `adjustedGlBalance`), never re-added here. The Add/Less labels were checked
 * against the 2026-10-04 sample's own arithmetic:
 *   4,694,635.61 + 0 - 5,000.00                 = 4,689,635.61  (bank)
 *  -8,005,009.00 + 4,932,753.59 - 122.00        = -3,072,377.41 (GL)
 *   4,689,635.61 - (-3,072,377.41)              = 7,762,013.02  (difference)
 * The two bank-originated totals were 0 in that sample, so their signs follow
 * the standard bank-reconciliation convention rather than observed data.
 *
 * NOT SHOWN since 2026-10-10 (user): the two side cards are commented out in
 * the render below, kept for an easy revert. Only the closing balances remain,
 * inside the Difference card (CLOSING_BALANCE_ROWS).
 */
// const RECONCILIATION_SIDES = [
//   {
//     title: 'Bank Statement',
//     rows: [
//       { key: 'statementClosingBalance', label: 'Statement Closing Balance' },
//       { key: 'depositInTransitTotal', label: 'Add: Deposits in Transit' },
//       { key: 'outstandingTotal', label: 'Less: Outstanding Payments' }
//     ],
//     total: { key: 'adjustedBankBalance', label: 'Adjusted Bank Balance' }
//   },
//   {
//     title: 'General Ledger',
//     rows: [
//       { key: 'glClosingBalance', label: 'GL Closing Balance' },
//       {
//         key: 'bankOriginatedDepositTotal',
//         label: 'Add: Bank-Originated Deposits'
//       },
//       {
//         key: 'bankOriginatedWithdrawalTotal',
//         label: 'Less: Bank-Originated Withdrawals'
//       },
//       { key: 'notYetInGlDepositTotal', label: 'Add: Deposits Not Yet in GL' },
//       {
//         key: 'notYetInGlWithdrawalTotal',
//         label: 'Less: Withdrawals Not Yet in GL'
//       }
//     ],
//     total: { key: 'adjustedGlBalance', label: 'Adjusted GL Balance' }
//   }
// ];

/**
 * The two closing balances shown above the Difference - all that is left of
 * the Bank Statement / General Ledger cards (user, 2026-10-10).
 */
const CLOSING_BALANCE_ROWS = [
  { key: 'statementClosingBalance', label: 'Statement Closing Balance' },
  { key: 'glClosingBalance', label: 'GL Closing Balance' }
];

/**
 * A notice about the run - why it cannot be submitted, why it was sent back -
 * as a neutral white panel like the blocks below it, with only a thin
 * left edge and the icon in the tone's colour (user, 2026-10-25: the client
 * does not want the yellow-on-yellow Bootstrap alert). The text stays the
 * theme's main text colour, so it reads in both themes. Server text renders
 * as text nodes.
 */
const NOTICE_ACCENT = {
  // Darkened: raw --warning (amber #FFC107) is ~1.6:1 on white; at 65% under
  // black it is ~3.8:1 there and ~3.9:1 on the dark card - visible in both.
  warning: 'color-mix(in srgb, var(--warning) 65%, #000)',
  danger: 'var(--danger)'
};

const RunNotice = ({
  tone = 'warning',
  icon: Icon,
  title,
  children,
  testId
}) => (
  <div
    className="d-flex align-items-start gap-2 rounded px-3 py-2 mb-3"
    style={{
      backgroundColor: 'var(--card-bg)',
      border: '1px solid var(--border-color)',
      borderLeft: `0.25rem solid ${NOTICE_ACCENT[tone]}`
    }}
    role="status"
    data-testid={testId}>
    <Icon
      size="1.25rem"
      aria-hidden="true"
      style={{ color: NOTICE_ACCENT[tone], flexShrink: 0, marginTop: '0.1rem' }}
    />
    <div style={{ minWidth: 0, color: 'var(--text-main)' }}>
      <div className="fw-semibold">{title}</div>
      <div className="fs-12 text-break">{children}</div>
    </div>
  </div>
);

/**
 * The white panels under the header - balances, Run Details - with the same
 * `rounded` corners and border as RunNotice, so all three edges line up.
 */
const PANEL_STYLE = {
  backgroundColor: 'var(--card-bg)',
  border: '1px solid var(--border-color)',
  // Explicit - the card's own text is a dim grey in dark mode.
  color: 'var(--text-main)'
};

/**
 * The run's reference facts behind a header, closed by default (user,
 * 2026-10-25) - the balances are what a reader needs first. Stays as the user
 * leaves it.
 */
const RunDetailsPanel = ({ children }) => {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="rounded mt-2 overflow-hidden"
      style={PANEL_STYLE}
      data-testid="bank-run-details">
      <button
        type="button"
        className={styles.disclosure}
        aria-expanded={open}
        aria-controls="bank-run-details-body"
        onClick={() => setOpen((value) => !value)}
        data-testid="bank-run-details-toggle">
        <span className="fw-semibold">Run Details</span>
        <MdExpandMore
          size="1.4rem"
          aria-hidden="true"
          className={`${styles.chevron} ${open ? styles.chevronOpen : ''}`}
        />
      </button>
      {/* No className on Collapse - it would land on the body, and a
          Bootstrap spacing utility there wins with !important. */}
      <Collapse in={open}>
        <div id="bank-run-details-body">
          <div className="px-3 pt-2 pb-3">{children}</div>
        </div>
      </Collapse>
    </div>
  );
};

/** A count, or a dash. A real 0 is an answer, so `??` not `||`. */
const renderCount = (value) =>
  typeof value === 'number' ? value.toLocaleString() : (value ?? '-');

/** Amounts arrive as strings ("4694635.61000"); a missing one reads '-'. */
const renderAmount = (value) =>
  value === null || value === undefined || value === ''
    ? '-'
    : amountFormatter(value);

const isNegative = (value) => parseFloat(value) < 0;

/** A labelled fact; label above value, the layout RunSummaryCard uses. */
const Fact = ({ label, children }) => (
  <div className="col-6 col-md-4 col-xl-3">
    <div className="text-muted fs-12">{label}</div>
    <div className="fw-semibold text-break">{children ?? '-'}</div>
  </div>
);

/**
 * One bank reconciliation run - the `BankReconciliationRun/Get/{runId}` record.
 *
 * Shared by Bank Run Details (a stored run opened from history) and Bank
 * Reconciliation (the run just started from an upload), the same split OTA
 * has between RunDetails and RunSummaryCard - so the two screens cannot drift.
 *
 * Resolves the account's NAME (the record carries only its id and number)
 * and the status's name and code itself; both lookups are session-cached, so
 * each consumer costs nothing extra.
 *
 * `actions` is a slot for the header's right-hand buttons - each screen has
 * its own (View Statement Lines, Open Run Details, Dismiss).
 *
 * `onCancelled` turns on Cancel Run (BankRunCancelButton) after them, and is
 * called once the backend has cancelled the run - each screen decides where
 * to go from there.
 *
 * `onRerun(newRunId, data)` turns on Re-Run (BankRunRerunButton), called once
 * Start has answered. Both buttons show in EVERY status (user, 2026-10-15):
 * when the run's status or flags do not allow one, it is faded and its click
 * says why (Utils/runActions.js) - rather than appearing and disappearing.
 *
 * "Activity Log" (BankRunLogButton) is always in the header - the run's
 * `Logs`, readable in every status (user, 2026-10-15).
 *
 * `extraFacts` (`[{ label, value }]`) and `notice` carry what the caller knows
 * and the record does not - e.g. what a just-finished Start reported about
 * carried items and replaced drafts. Rendered first in the facts grid / under
 * the header, same idea as RunSummaryCard's `extraFacts`.
 */
const BankRunSummaryCard = ({
  run,
  actions,
  extraFacts,
  notice,
  onCancelled,
  onRerun,
  className = 'p-3'
}) => {
  const { bankAccountOptions } = useBankAccountOptions(Boolean(run));

  /**
   * Read RAW rather than through `toEnumOptions`, which keeps only id/name -
   * the badge colour is keyed on the member's `code`.
   */
  const { data: runStatusResponse } = useGET(
    API.BANK_RECON_ENUM_RUN_STATUSES,
    null,
    Boolean(run),
    ENUM_QUERY_OPTIONS
  );

  const status = useMemo(() => {
    const member = (runStatusResponse?.data ?? []).find(
      (item) => String(item?.value) === String(run?.status)
    );
    return {
      name: member?.name ?? (run?.status != null ? String(run.status) : ''),
      code: member?.code ?? null
    };
  }, [runStatusResponse, run?.status]);

  if (!run) return null;

  const bankAccountLabel =
    bankAccountOptions.find((option) => option.id === run?.bankAccountId)
      ?.name ??
    run?.bankAccountNo ??
    '';

  const period = [run?.periodFrom, run?.periodTo]
    .map((value) => dateFormatter(value))
    .filter(Boolean)
    .join('  to  ');

  const runLabel = [bankAccountLabel, period].filter(Boolean).join(' · ');

  // Re-run and Cancel can only be TAKEN on a draft (approval workflow, user,
  // 2026-10-15), but are shown whenever the screen offers them - outside a
  // draft their click explains why (Utils/runActions.js).
  const canCancel = Boolean(onCancelled);
  const canRerun = Boolean(onRerun);

  const glWindow = [run?.glWindowFrom, run?.glWindowTo]
    .map((value) => dateFormatter(value))
    .filter(Boolean)
    .join('  to  ');

  return (
    <div
      className={className}
      style={{
        border: '1px solid var(--primary)',
        borderRadius: '0.65rem',
        backgroundColor: 'var(--rgba-primary-1)'
      }}>
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
        <div>
          <div className="d-flex align-items-center flex-wrap gap-2 mb-1">
            <h5 className="mb-0">Reconciliation Summary</h5>
            {/* Every run status as a step bar, the current one filled (user,
                2026-10-15) - where the run is in the workflow at a glance.
                The badge only until the RunStatuses enum has arrived. */}
            {runStatusResponse?.data?.length ? (
              <RunStatusBar
                statuses={runStatusResponse.data}
                current={run?.status}
              />
            ) : (
              status.name && (
                <span
                  className={`badge ${STATUS_BADGE_CLASS[status.code] ?? 'bg-secondary text-white'}`}>
                  {status.name}
                </span>
              )
            )}
            <span
              className={`badge ${run?.isBalanced ? 'bg-success text-white' : 'bg-danger text-white'}`}>
              {run?.isBalanced ? 'Balanced' : 'Not Balanced'}
            </span>
          </div>
          <div className="text-muted fs-12">{runLabel}</div>
          {/* Run ID - hidden from users for now (user, 2026-10-10); kept
              commented for an easy revert.
          {bankRunIdOf(run) && (
            <div className="text-muted fs-12">
              Run ID: <span className="fw-semibold">{bankRunIdOf(run)}</span>
            </div>
          )}
          */}
        </div>

        {/* Always at least Activity Log - the run's log is readable in every
            status (user, 2026-10-15). */}
        <div className="d-flex flex-wrap gap-2">
          {actions}
          <BankRunLogButton
            runId={bankRunIdOf(run)}
            subtitle={runLabel}
            variant="button"
          />
          {canRerun && (
            <BankRunRerunButton
              run={run}
              bankAccountLabel={bankAccountLabel}
              onRerun={onRerun}
            />
          )}
          {canCancel && (
            <BankRunCancelButton
              runId={bankRunIdOf(run)}
              runLabel={runLabel}
              onCancelled={onCancelled}
              // Status, then canCancel / cancelBlockedReason when the record
              // carries them; without them the backend's refusal shows in
              // the modal.
              availability={cancelAvailability(run)}
            />
          )}
        </div>
      </div>

      {notice && (
        <div className="alert alert-info py-2 px-3 fs-12">{notice}</div>
      )}

      {/* Why the run cannot move on, in the backend's own words - shown
          whenever it says so, rather than leaving a disabled action to be
          puzzled over once actions exist. Rendered as text nodes. */}
      {/* Field names per the backend's 2026-10-15 rename (blockedReason ->
          submitBlockedReason, rejectionReason -> sendBackReason), read with
          a fallback to the old names. */}
      {/* A draft only (user, 2026-10-29): on a submitted run the backend's
          reason reads "A reconciliation in PendingApproval cannot be
          submitted", a notice about a step that is not on offer. */}
      {isRunDraft(run) &&
        run?.canSubmit === false &&
        submitBlockedReasonOf(run) && (
          <RunNotice
            // A warning, not just information (user, 2026-10-25): the run
            // cannot move on until these are resolved.
            tone="warning"
            icon={MdWarningAmber}
            title="Not ready to submit for approval"
            testId="bank-run-submit-blocked">
            {submitBlockedReasonOf(run)}
          </RunNotice>
        )}
      {sendBackReasonOf(run) && (
        <RunNotice
          tone="danger"
          icon={MdUndo}
          title="Sent back by the approver"
          testId="bank-run-sent-back">
          {sendBackReasonOf(run)}
        </RunNotice>
      )}

      {/* Count tiles - not required (user, 2026-10-10); kept commented for
          an easy revert, with COUNT_TILES.

      <div className="row g-2">
        {COUNT_TILES.map((tile) => (
          <div className="col-6 col-md-4 col-xl-2" key={tile.key}>
            <div
              className="h-100 p-2 rounded"
              style={{
                backgroundColor: 'var(--card-bg)',
                borderLeft: `0.25rem solid ${tile.accent}`
              }}>
              <div className="text-muted fs-12">{tile.label}</div>
              <div className="fs-5 fw-bold">{renderCount(run?.[tile.key])}</div>
            </div>
          </div>
        ))}
      </div>
      */}

      {/* Bank Statement / General Ledger cards - not required (user,
          2026-10-10); their closing balances moved into the Difference card
          below. Kept commented for an easy revert, with RECONCILIATION_SIDES.

      <div className="row g-3 mt-1">
        {RECONCILIATION_SIDES.map((side) => (
          <div className="col-12 col-lg-6" key={side.title}>
            <div
              className="h-100 p-3 rounded d-flex flex-column"
              style={{ backgroundColor: 'var(--card-bg)' }}>
              <div className="fw-bold mb-2">{side.title}</div>

              {side.rows.map((row) => (
                <div
                  className="d-flex justify-content-between align-items-baseline gap-3 py-1"
                  key={row.key}>
                  <span className="text-muted fs-12">{row.label}</span>
                  <span
                    className={`fw-semibold ${isNegative(run?.[row.key]) ? 'text-danger' : ''}`}>
                    {renderAmount(run?.[row.key])}
                  </span>
                </div>
              ))}

              (`mt-auto` pins the total to the bottom, so the two adjusted
              balances sit on one line even though the GL side has more
              adjustments.)
              <div
                className="d-flex justify-content-between align-items-baseline gap-3 pt-2 mt-auto"
                style={{ borderTop: '1px solid var(--primary)' }}>
                <span className="fw-bold">{side.total.label}</span>
                <span
                  className={`fw-bold ${isNegative(run?.[side.total.key]) ? 'text-danger' : ''}`}>
                  {renderAmount(run?.[side.total.key])}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
      */}

      {/* The two closing balances and the Difference side by side, label
          above value (user, 2026-10-25) - as full-width rows the label sat at
          one edge of the card and its amount at the other. Stacked on a
          phone, the two balances still paired. */}
      <div
        className="row g-3 mt-3 mx-0 pb-3 rounded"
        style={PANEL_STYLE}
        data-testid="bank-run-difference">
        {CLOSING_BALANCE_ROWS.map((row) => (
          <div className="col-6 col-md-4" key={row.key}>
            {/* Bold like Difference (user, 2026-10-25). */}
            <div className="fs-12 fw-bold">{row.label}</div>
            <div
              className={`fs-6 ${isNegative(run?.[row.key]) ? 'text-danger' : ''}`}>
              {renderAmount(run?.[row.key])}
            </div>
          </div>
        ))}

        <div className="col-12 col-md-4">
          <div className="fs-12 fw-bold">
            Difference
            {/* <span className="text-muted fs-12 fw-normal ms-2">
              Adjusted Bank Balance - Adjusted GL Balance
            </span> */}
          </div>
          <div
            className={`fs-5 fw-bold ${run?.isBalanced ? 'text-success' : 'text-danger'}`}>
            {renderAmount(run?.difference)}
          </div>
        </div>
      </div>

      <RunDetailsPanel>
        <div className="row g-2 mx-0">
          {(extraFacts ?? []).map((fact) => (
            <Fact key={fact.label} label={fact.label}>
              {fact.value}
            </Fact>
          ))}
          <Fact label="Bank Code">{run?.bankCode}</Fact>
          <Fact label="Bank Account No.">{run?.bankAccountNo}</Fact>
          {/* The GL code (user, 2026-10-28), as on Previous Bank Runs - it
              showed the chart of account no. until then:
          <Fact label="GL Account No.">{run?.chartOfAccountNo}</Fact> */}
          <Fact label="GL Account No.">{run?.glCode}</Fact>
          <Fact label="Statement Opening Balance">
            {renderAmount(run?.statementOpeningBalance)}
          </Fact>
          <Fact label="GL Lookup Window">{glWindow || '-'}</Fact>
          <Fact label="GL Lookup Months (Threshold Months)">
            {`${renderCount(run?.glLookupMonthsBackward)} back / ${renderCount(run?.glLookupMonthsForward)} forward`}
          </Fact>
          <Fact label="Created At">
            {formatDateWithTime12H(run?.createdDate) || '-'}
          </Fact>
          {/* The date only. " by <submittedBy>" / " by <reviewedBy>" are
              commented out 2026-10-29 (user): the backend sends user ids,
              not names. They were:
          `${formatDateWithTime12H(run.submittedDate)}${run?.submittedBy ? ` by ${run.submittedBy}` : ''}`
          `${formatDateWithTime12H(run.reviewedDate)}${run?.reviewedBy ? ` by ${run.reviewedBy}` : ''}` */}
          <Fact label="Submitted">
            {run?.submittedDate
              ? formatDateWithTime12H(run.submittedDate)
              : 'Not submitted'}
          </Fact>
          <Fact label="Reviewed">
            {run?.reviewedDate
              ? formatDateWithTime12H(run.reviewedDate)
              : 'Not reviewed'}
          </Fact>
        </div>
      </RunDetailsPanel>
    </div>
  );
};

export default BankRunSummaryCard;
