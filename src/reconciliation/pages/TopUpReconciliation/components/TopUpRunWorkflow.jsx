// --- third-party packages ---
import { useState } from 'react';
import { MdPlaylistAddCheck, MdSend, MdUndo, MdVerified } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import RunActionButton from '@reconciliation/components/RunActionButton';

// --- other modules ---
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { formatDateWithTime12H } from '@accounting/utilities/acc_dateFormatter';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

// --- local ---
import useRefreshTopUpRun from '../hooks/use-refresh-top-up-run.hook';
import {
  LIST_PATH,
  RUN_STATUS,
  approveAvailability,
  isRunEditable,
  openCountOf,
  processAvailability,
  runField,
  sendBackAvailability,
  statusOf,
  submitAvailability
} from '../utils/topUpRun';
import TopUpReasonModal from './TopUpReasonModal';

const STEP = {
  submit: {
    endpoint: API.TOPUP_WORKFLOW_SUBMIT,
    title: 'Send for Approval',
    submitLabel: 'Send for Approval',
    busyLabel: 'Sending...',
    submitVariant: 'primary',
    reasonLabel: 'Note for the approver',
    reasonRequired: false,
    placeholder: 'Anything the approver should know (optional)',
    successFallback: 'Sent for approval',
    failureFallback: 'The reconciliation could not be sent for approval.',
    text: 'The reconciliation goes to the approver. Its rows can no longer be changed unless it is sent back.'
  },
  approve: {
    endpoint: API.TOPUP_WORKFLOW_APPROVE,
    title: 'Approve Top-up Reconciliation',
    submitLabel: 'Approve',
    busyLabel: 'Approving...',
    submitVariant: 'success',
    reasonLabel: 'Note',
    reasonRequired: false,
    placeholder: 'Optional note',
    successFallback: 'Reconciliation approved',
    failureFallback: 'The reconciliation could not be approved.',
    text: 'Once approved, the reconciliation can be processed. Nothing is posted yet.'
  },
  sendBack: {
    endpoint: API.TOPUP_WORKFLOW_SEND_BACK,
    title: 'Send Back to the Preparer',
    submitLabel: 'Send Back',
    busyLabel: 'Sending back...',
    submitVariant: 'danger',
    reasonLabel: 'Reason',
    reasonRequired: true,
    placeholder: 'What needs to be fixed?',
    successFallback: 'Sent back to the preparer',
    failureFallback: 'The reconciliation could not be sent back.',
    text: 'The reconciliation goes back to Draft so the preparer can change its rows.'
  },
  process: {
    endpoint: API.TOPUP_WORKFLOW_PROCESS,
    title: 'Process Top-up Reconciliation',
    submitLabel: 'Process',
    busyLabel: 'Processing...',
    submitVariant: 'success',
    reasonLabel: 'Note',
    reasonRequired: false,
    placeholder: 'Optional note',
    successFallback: 'Reconciliation processed',
    failureFallback: 'Accounting refused the vouchers. Nothing was posted.',
    text: 'Every voucher is posted to Accounting at once - all of them or none. This is final.'
  }
};

const stamp = (date) => (date ? ` on ${formatDateWithTime12H(date)}` : '');

const TopUpRunWorkflow = ({ run }) => {
  const runId = run?.id;
  const [step, setStep] = useState(null);
  const navigate = useNavigate();
  const refreshRun = useRefreshTopUpRun(runId);

  const { hasPermission: hasRunPermission } = useAccessPermission(
    AccountingComponentCode.RunReconciliation
  );
  const { hasPermission: hasApprovePermission } = useAccessPermission(
    AccountingComponentCode.ApproveReconciliation
  );

  if (!run) return null;

  const status = statusOf(run);
  if (status === RUN_STATUS.UPLOADED || status === RUN_STATUS.CANCELLED)
    return null;

  const openCount = openCountOf(run);

  let note = null;
  if (status === RUN_STATUS.DRAFT && run?.canSubmit !== true && openCount > 0) {
    note = (
      <span className="text-warning fs-12">
        {openCount.toLocaleString()} row{openCount === 1 ? '' : 's'} still open
      </span>
    );
  } else if (status === RUN_STATUS.PENDING_APPROVAL) {
    note = (
      <span className="fs-12 text-muted">
        Sent for approval{stamp(runField(run, 'submittedDate'))}. Rows are
        locked until it is approved or sent back.
      </span>
    );
  } else if (status === RUN_STATUS.APPROVED) {
    note = (
      <span className="fs-12 text-muted">
        Approved{stamp(runField(run, 'reviewedDate'))}. Process it to post the
        vouchers.
      </span>
    );
  } else if (status === RUN_STATUS.PROCESSED) {
    note = (
      <span className="fs-12 text-success fw-semibold">
        Processed{stamp(runField(run, 'processedDate'))} - the vouchers are
        posted and this reconciliation is final.
      </span>
    );
  }

  const handleDone = () => {
    refreshRun();
    if (step === 'process') return;
    navigate(LIST_PATH, { replace: true });
  };

  const current = step ? STEP[step] : null;
  const isFinal = status === RUN_STATUS.PROCESSED;

  return (
    <>
      <div className="d-flex flex-wrap justify-content-end align-items-center gap-3 mt-3">
        {note}
        {isRunEditable(run) && hasRunPermission && (
          <RunActionButton
            availability={submitAvailability(run)}
            label="Send for Approval"
            testId="topup-run-submit"
            icon={MdSend}
            variant="primary"
            title="Send this reconciliation for approval"
            onClick={() => setStep('submit')}
          />
        )}
        {hasApprovePermission && !isFinal && (
          <>
            <RunActionButton
              availability={sendBackAvailability(run)}
              label="Send Back"
              testId="topup-run-send-back"
              icon={MdUndo}
              variant="outline-danger"
              title="Return the reconciliation to the preparer"
              onClick={() => setStep('sendBack')}
            />
            <RunActionButton
              availability={approveAvailability(run)}
              label="Approve"
              testId="topup-run-approve"
              icon={MdVerified}
              variant="success"
              title="Approve this reconciliation"
              onClick={() => setStep('approve')}
            />
            <RunActionButton
              availability={processAvailability(run)}
              label="Process"
              testId="topup-run-process"
              icon={MdPlaylistAddCheck}
              variant="success"
              title="Post every voucher to Accounting"
              onClick={() => setStep('process')}
            />
          </>
        )}
      </div>

      {current && (
        <TopUpReasonModal
          title={current.title}
          endpoint={current.endpoint}
          buildPayload={(reason) => ({ runId, ...(reason ? { reason } : {}) })}
          submitLabel={current.submitLabel}
          busyLabel={current.busyLabel}
          submitVariant={current.submitVariant}
          reasonLabel={current.reasonLabel}
          reasonRequired={current.reasonRequired}
          placeholder={current.placeholder}
          successFallback={current.successFallback}
          failureFallback={current.failureFallback}
          onClose={() => setStep(null)}
          onDone={handleDone}>
          {current.text}
        </TopUpReasonModal>
      )}
    </>
  );
};

export default TopUpRunWorkflow;
