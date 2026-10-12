// --- third-party packages ---
import { useState } from 'react';
import { Button } from 'react-bootstrap';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import ReasonActionModal from '@reconciliation/components/ReasonActionModal';

// --- other modules ---
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

/**
 * "Cancel Run" on a bank run's summary card (user, 2026-10-12) - rendered by
 * BankRunSummaryCard when its caller passes `onCancelled`, so Bank
 * Reconciliation and Bank Run Details get the same button.
 *
 * Asks for the reason (mandatory) in ReasonActionModal and sends
 * `BankReconciliationRun/Cancel` - exactly `{ runId, reason }`, the two keys
 * CancelRunRequestDto declares. A refusal (e.g. a status the backend will not
 * cancel) is shown inside the modal.
 *
 * Gated on Run Recon (7100): cancelling is the undo of running. `runLabel`
 * (account · period) names the run in the modal; `onCancelled` is where the
 * screen goes once the backend has accepted.
 *
 * `blockedReason` - set when the run record says it cannot be cancelled
 * (isCancelBlocked, the rule Run History's Delete uses) - disables the button
 * and is its hover text. A disabled `.btn` takes no pointer events, so the
 * text sits on a wrapping span.
 */
const BankRunCancelButton = ({
  runId,
  runLabel,
  onCancelled,
  blockedReason
}) => {
  const { hasPermission } = useAccessPermission(
    AccountingComponentCode.RunReconciliation
  );

  const [isOpen, setIsOpen] = useState(false);

  if (!hasPermission || !runId) return null;

  const isBlocked = Boolean(blockedReason);

  return (
    <>
      <span className="d-inline-block" title={blockedReason || undefined}>
        <Button
          type="button"
          variant="outline-danger"
          size="sm"
          disabled={isBlocked}
          onClick={() => setIsOpen(true)}
          data-testid="bank-run-cancel">
          Cancel Run
        </Button>
      </span>

      {isOpen && (
        <ReasonActionModal
          title="Cancel Reconciliation Run"
          endpoint={API.BANK_RECON_RUN_CANCEL}
          buildPayload={(reason) => ({ runId, reason })}
          submitLabel="Cancel Run"
          busyLabel="Cancelling..."
          // Not "Cancel" - next to "Cancel Run" it would read as the same
          // action.
          dismissLabel="Keep Run"
          placeholder="Why is this run being cancelled?"
          successFallback="Reconciliation run cancelled"
          failureFallback="The run could not be cancelled."
          testIdPrefix="bank-run-cancel"
          onClose={() => setIsOpen(false)}
          onDone={onCancelled}>
          {runLabel
            ? `The reconciliation run for ${runLabel} will be cancelled.`
            : 'This reconciliation run will be cancelled.'}
        </ReasonActionModal>
      )}
    </>
  );
};

export default BankRunCancelButton;
