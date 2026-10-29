// --- @reconciliation module ---
import {
  RUN_STATUS,
  submitBlockedReasonOf
} from '@reconciliation/Utils/bankReconLines';

// --- other modules ---
import { formatDateWithTime12H } from '@accounting/utilities/acc_dateFormatter';

/**
 * Whether each run-level action can be taken right now, and if not, WHY and
 * WHAT TO DO (user, 2026-10-15). The run card and the Summary tab's workflow
 * footer show every action in every status, so the user can see what the
 * workflow offers; an action that cannot be taken stays clickable and its
 * click explains itself (runActionUnavailableAlert) instead of hiding.
 *
 * One place, so the card and the footer can never give two different reasons
 * for the same action. A missing PERMISSION is not handled here - an action
 * the role may never take stays hidden, as everywhere else in the app.
 *
 * Every function returns `{ available: true }` or
 * `{ available: false, reason, next }` - `reason` says why, `next` what to do
 * (null when there is nothing to do).
 */

const AVAILABLE = Object.freeze({ available: true });

const unavailable = (reason, next = null) => ({
  available: false,
  reason,
  next
});

const statusOf = (run) => Number(run?.status);

/**
 * " on 14 Oct 2026 04:01 PM", or ''. The " by A. Person" part is commented
 * out 2026-10-29 (user), as in BankRunWorkflowActions: the backend sends a
 * user id, not a name. Callers still pass it; restore once a name arrives:
 *
 * const stamp = (date, by) => {
 *   const text = [date && `on ${formatDateWithTime12H(date)}`, by && `by ${by}`]
 *     .filter(Boolean)
 *     .join(' ');
 *   return text ? ` ${text}` : '';
 * };
 */
const stamp = (date) => (date ? ` on ${formatDateWithTime12H(date)}` : '');

const FINAL = 'Approval is final - a completed reconciliation is not changed.';
const ASK_SEND_BACK =
  'Ask the approver to send it back. It returns to Draft, where it can be changed again.';

/** A status outside the approval path (legacy Rejected / Reopened). */
const notADraft = (verb) =>
  unavailable(`Only a draft run can be ${verb}. This run is not a draft.`);

export const rerunAvailability = (run) => {
  switch (statusOf(run)) {
    case RUN_STATUS.DRAFT:
      break;
    case RUN_STATUS.PENDING_APPROVAL:
      return unavailable(
        'This run is waiting for approval, so it cannot be re-run.',
        ASK_SEND_BACK
      );
    case RUN_STATUS.COMPLETED:
      return unavailable(
        'This reconciliation is approved, so it cannot be re-run.',
        FINAL
      );
    default:
      return notADraft('re-run');
  }
  // Start needs both; a record without them cannot be re-run from here.
  if (!run?.bankAccountId || !run?.bankStatementUploadId) {
    return unavailable(
      'This run does not carry its bank account and statement, which a re-run needs.',
      'Run the reconciliation again from the statement on Uploaded Bank Statements.'
    );
  }
  if (run?.canRerun === false) {
    return unavailable(
      'The system does not allow this run to be re-run right now.',
      'Refresh the page. If it stays unavailable, contact your administrator.'
    );
  }
  return AVAILABLE;
};

export const cancelAvailability = (run) => {
  switch (statusOf(run)) {
    case RUN_STATUS.DRAFT:
      break;
    case RUN_STATUS.PENDING_APPROVAL:
      return unavailable(
        'This run is waiting for approval, so it cannot be cancelled.',
        ASK_SEND_BACK
      );
    case RUN_STATUS.COMPLETED:
      return unavailable(
        'This reconciliation is approved, so it cannot be cancelled.',
        FINAL
      );
    default:
      return notADraft('cancelled');
  }
  // isCancelBlocked's rule (GetAll rows and the run record carry both).
  if (run?.canCancel === false || run?.cancelBlockedReason) {
    return unavailable(
      run?.cancelBlockedReason ||
        'The system does not allow this run to be cancelled.',
      'A run whose resolutions have posted vouchers in Accounting cannot be cancelled. To check the period again, use Re-Run. If this run itself has to go, contact your administrator.'
    );
  }
  return AVAILABLE;
};

/**
 * @param openCount lines still open, from the Summary tab - the most likely
 *                  reason a draft cannot be submitted when the backend gives
 *                  none of its own
 */
export const submitAvailability = (run, { openCount = 0 } = {}) => {
  switch (statusOf(run)) {
    case RUN_STATUS.DRAFT:
      break;
    case RUN_STATUS.PENDING_APPROVAL:
      return unavailable(
        `This run was already submitted${stamp(run?.submittedDate, run?.submittedBy)} and is waiting for approval.`,
        'An approver can now approve it or send it back.'
      );
    case RUN_STATUS.COMPLETED:
      return unavailable(
        `This reconciliation was already approved${stamp(run?.reviewedDate, run?.reviewedBy)}.`,
        FINAL
      );
    default:
      return notADraft('submitted');
  }
  // Flag only - Submit has no permission code, and an older record without
  // the flag is not assumed submittable.
  if (run?.canSubmit === true) return AVAILABLE;

  let reason = 'The system does not allow this run to be submitted yet.';
  if (submitBlockedReasonOf(run)) {
    reason = submitBlockedReasonOf(run);
  } else if (openCount > 0) {
    reason = `${openCount.toLocaleString()} line${openCount === 1 ? ' is' : 's are'} still open.`;
  }
  return unavailable(
    reason,
    'Resolve the open lines (the list above says what to check on each), Re-Run to confirm the difference is 0, then submit.'
  );
};

/** Approve and Send Back - both act on a run pending approval. */
const reviewAvailability = (run, flag, verb) => {
  switch (statusOf(run)) {
    case RUN_STATUS.PENDING_APPROVAL:
      break;
    case RUN_STATUS.DRAFT:
      return unavailable(
        `This run has not been submitted for approval yet, so it cannot be ${verb}.`,
        'The preparer submits it first - then it can be approved or sent back here.'
      );
    case RUN_STATUS.COMPLETED:
      return unavailable(
        `This reconciliation was already approved${stamp(run?.reviewedDate, run?.reviewedBy)}, so it cannot be ${verb}.`,
        FINAL
      );
    default:
      return unavailable(
        `Only a run pending approval can be ${verb}. This run is not pending approval.`
      );
  }
  if (flag === true) return AVAILABLE;
  return unavailable(
    // Not submitBlockedReason - that one is about Submit only (renamed from
    // blockedReason, 2026-10-15).
    `The system does not allow you to ${verb === 'approved' ? 'approve' : 'send back'} this run.`,
    'Another approver may need to do it. If you should be able to, contact your administrator.'
  );
};

export const approveAvailability = (run) =>
  reviewAvailability(run, run?.canApprove, 'approved');

export const sendBackAvailability = (run) =>
  reviewAvailability(run, run?.canSendBack, 'sent back');
