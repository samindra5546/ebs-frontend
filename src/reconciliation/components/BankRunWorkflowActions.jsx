// --- third-party packages ---
import { useState } from 'react';
import { MdSend, MdUndo, MdVerified } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import ReasonActionModal from '@reconciliation/components/ReasonActionModal';
import RunActionButton from '@reconciliation/components/RunActionButton';
import useRefreshRun from '@reconciliation/hooks/use-refresh-run.hook';
import {
  RUN_STATUS,
  isRunDraft,
  submitBlockedReasonOf
} from '@reconciliation/Utils/bankReconLines';
import {
  approveAvailability,
  sendBackAvailability,
  submitAvailability
} from '@reconciliation/Utils/runActions';

// --- other modules ---
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { formatDateWithTime12H } from '@accounting/utilities/acc_dateFormatter';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

/**
 * The three workflow steps - all `{ runId, reason? }` (RunWorkflowRequestDto).
 * A note is optional for Submit and Approve; Send Back requires one, so the
 * preparer is told what to fix (the DTO itself makes it optional).
 */
const STEP = {
  submit: {
    endpoint: API.BANK_RECON_RUN_SUBMIT,
    title: 'Submit for Approval',
    submitLabel: 'Submit for Approval',
    busyLabel: 'Submitting...',
    submitVariant: 'primary',
    reasonLabel: 'Note for the approver',
    reasonRequired: false,
    placeholder: 'Anything the approver should know (optional)',
    successFallback: 'Submitted for approval',
    failureFallback: 'The run could not be submitted.',
    text: 'The run goes to the approver. Its lines can no longer be changed unless it is sent back.'
  },
  approve: {
    endpoint: API.BANK_RECON_RUN_APPROVE,
    title: 'Approve Reconciliation',
    submitLabel: 'Approve',
    busyLabel: 'Approving...',
    submitVariant: 'success',
    reasonLabel: 'Note',
    reasonRequired: false,
    placeholder: 'Optional note',
    successFallback: 'Reconciliation approved',
    failureFallback: 'The run could not be approved.',
    text: 'Approving completes this reconciliation. It is final - it cannot be reopened or cancelled afterwards.'
  },
  sendBack: {
    endpoint: API.BANK_RECON_RUN_SEND_BACK,
    title: 'Send Back to the Preparer',
    submitLabel: 'Send Back',
    busyLabel: 'Sending back...',
    submitVariant: 'danger',
    reasonLabel: 'Reason',
    reasonRequired: true,
    placeholder: 'What needs to be fixed?',
    successFallback: 'Sent back to the preparer',
    failureFallback: 'The run could not be sent back.',
    text: 'The run goes back to Draft so the preparer can change its lines.'
  }
};

/**
 * "on 14 Oct 2026 04:01 PM", from whatever the run carries. The "by A. Person"
 * part is commented out 2026-10-29 (user): `submittedBy` / `reviewedBy` come
 * back as user ids, not names, which mean nothing to the reader. Callers
 * still pass the id; restore it here once the backend sends a name:
 *
 * const stamp = (date, by) =>
 *   [date && `on ${formatDateWithTime12H(date)}`, by && `by ${by}`]
 *     .filter(Boolean)
 *     .join(' ');
 */
const stamp = (date) => (date ? `on ${formatDateWithTime12H(date)}` : '');

/**
 * The run's approval workflow, under the Reconciliation Summary (user,
 * 2026-10-15) - what each status allows, each step usable only on the run's
 * own flag:
 *   Draft            - Submit for Approval (`canSubmit`); the backend's
 *                      `submitBlockedReason`, else the open-line count,
 *                      beside it;
 *   Pending Approval - Approve (`canApprove`) and Send Back (`canSendBack`);
 *   Completed        - nothing: approval is final.
 * Send Back and Approve show in EVERY status (user, 2026-10-15), so the user
 * sees the whole workflow; one that cannot be used now is faded and its click
 * says why and what to do (Utils/runActions.js). They are still HIDDEN from a
 * role without Approve Recon (7300) - a permission is not something the user
 * can fix, so there is nothing to explain. Submit for Approval shows on a
 * DRAFT only, and only with Run Recon (7100), the preparer's code (user,
 * 2026-10-29): offered on a submitted or approved run it read as a next step,
 * and an approver should not submit a preparer's run.
 *
 * After any of the three succeeds the user is taken back to Previous Bank
 * Runs (user, 2026-10-29), as Cancel Run already does - the run's status has
 * changed, and staying on it invited a second, wrong action (an approver who
 * had just sent a run back saw Submit for Approval on it).
 * (Re-run and Cancel are on the run card.) Each step asks for its note in
 * ReasonActionModal, then the whole run is refreshed - its status and flags
 * change, and with them every line action.
 */
const BankRunWorkflowActions = ({ run, runId, openCount }) => {
  const [step, setStep] = useState(null);
  const refreshRun = useRefreshRun(runId, run?.bankAccountId);
  const navigate = useNavigate();

  /**
   * The step is done: refresh the run's cached queries (the list will show
   * its new status), then leave it - `replace`, so Back does not return to
   * the run as it was.
   */
  const handleDone = () => {
    refreshRun();
    navigate('/bank-run-history', { replace: true });
  };

  // Approve and Send Back need Approve Recon (7300) on the menu as well as
  // the run's flags (user, 2026-10-15) - an approver's code, not a preparer's.
  const { hasPermission: hasApprovePermission } = useAccessPermission(
    AccountingComponentCode.ApproveReconciliation
  );

  // Submit for Approval needs Run Recon (7100) - the preparer's code, the one
  // Re-Run checks (user, 2026-10-29). An approver without it who sends a run
  // back no longer finds Submit for Approval on the draft it left behind.
  const { hasPermission: hasRunPermission } = useAccessPermission(
    AccountingComponentCode.RunReconciliation
  );

  if (!run) return null;

  const status = Number(run?.status);

  let note = null;
  if (status === RUN_STATUS.DRAFT) {
    if (run?.canSubmit !== true && submitBlockedReasonOf(run)) {
      note = (
        <span className="text-warning fs-12">{submitBlockedReasonOf(run)}</span>
      );
    } else if (openCount > 0) {
      note = (
        <span className="text-warning fs-12">
          {openCount.toLocaleString()} line{openCount === 1 ? '' : 's'} still
          open
        </span>
      );
    }
  } else if (status === RUN_STATUS.PENDING_APPROVAL) {
    note = (
      <span className="fs-12 text-muted">
        Submitted for approval
        {stamp(run?.submittedDate, run?.submittedBy) &&
          ` ${stamp(run?.submittedDate, run?.submittedBy)}`}
        . Lines are locked until it is approved or sent back.
      </span>
    );
  } else if (status === RUN_STATUS.COMPLETED) {
    note = (
      <span className="fs-12 text-success fw-semibold">
        Approved
        {stamp(run?.reviewedDate, run?.reviewedBy) &&
          ` ${stamp(run?.reviewedDate, run?.reviewedBy)}`}{' '}
        - this reconciliation is final.
      </span>
    );
  }

  const buttons = (
    <>
      {/* A draft's step only, and the preparer's: Run Recon (7100) (user,
          2026-10-29) - see above. */}
      {isRunDraft(run) && hasRunPermission && (
        <RunActionButton
          availability={submitAvailability(run, { openCount })}
          label="Submit for Approval"
          icon={MdSend}
          variant="primary"
          title="Submit this reconciliation for approval"
          onClick={() => setStep('submit')}
          testId="bank-run-submit"
        />
      )}
      {hasApprovePermission && (
        <>
          <RunActionButton
            availability={sendBackAvailability(run)}
            label="Send Back"
            icon={MdUndo}
            variant="outline-danger"
            title="Return the run to the preparer"
            onClick={() => setStep('sendBack')}
            testId="bank-run-send-back"
          />
          <RunActionButton
            availability={approveAvailability(run)}
            label="Approve"
            icon={MdVerified}
            variant="success"
            title="Approve this reconciliation"
            onClick={() => setStep('approve')}
            testId="bank-run-approve"
          />
        </>
      )}
    </>
  );

  const current = step ? STEP[step] : null;

  return (
    <>
      <div
        className="d-flex flex-wrap justify-content-end align-items-center gap-3 mt-3"
        data-testid="bank-run-workflow">
        {note}
        {buttons}
      </div>

      {current && (
        <ReasonActionModal
          title={current.title}
          endpoint={current.endpoint}
          // Exactly RunWorkflowRequestDto's keys; an empty note is left out.
          buildPayload={(reason) => ({
            runId,
            ...(reason ? { reason } : {})
          })}
          submitLabel={current.submitLabel}
          busyLabel={current.busyLabel}
          submitVariant={current.submitVariant}
          reasonLabel={current.reasonLabel}
          reasonRequired={current.reasonRequired}
          placeholder={current.placeholder}
          successFallback={current.successFallback}
          failureFallback={current.failureFallback}
          testIdPrefix={`bank-run-${step}`}
          onClose={() => setStep(null)}
          onDone={handleDone}>
          {current.text}
        </ReasonActionModal>
      )}
    </>
  );
};

export default BankRunWorkflowActions;
