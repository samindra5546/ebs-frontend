// --- third-party packages ---
import { useState } from 'react';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import ResolveFailureAlert from '@reconciliation/components/ResolveFailureAlert';
import usePost from '@reconciliation/hooks/use-post.hook';
import { toFailureDetails } from '@reconciliation/Utils/failureDetails';
import {
  RESOLVE_TEXT_MAX,
  trimmedText
} from '@reconciliation/Utils/resolveForm';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { notifySuccess } from '@accounting/utils/customToast';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

/** The reason is mandatory (user, 2026-10-12); the DTO caps it at 1000. */
const CANCEL_RUN_SCHEMA = yup.object({
  reason: trimmedText('Reason', { required: true })
});

/**
 * Asks for the reason and sends `BankReconciliationRun/Cancel` - exactly
 * `{ runId, reason }`, the two keys CancelRunRequestDto declares.
 *
 * Mounted only while open, so every opening starts with an empty reason and
 * no stale refusal. A refusal (e.g. a status the backend will not cancel)
 * is shown inside the modal, like the resolve modals.
 */
const BankRunCancelModal = ({ runId, runLabel, onClose, onCancelled }) => {
  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(CANCEL_RUN_SCHEMA),
    defaultValues: { reason: '' }
  });

  const [failure, setFailure] = useState(null);

  const onSuccess = (message) => {
    notifySuccess(message || 'Reconciliation run cancelled');
    onClose();
    onCancelled?.();
  };

  const onError = (error) => {
    setFailure(toFailureDetails(error?.response?.data));
  };

  const { mutate: cancelRun, isLoading: cancelling } = usePost(
    API.BANK_RECON_RUN_CANCEL,
    onSuccess,
    onError
  );

  const onSubmit = (values) => {
    setFailure(null);
    cancelRun({ runId, reason: values.reason.trim() });
  };

  return (
    <CommonModal
      show={true}
      onClose={cancelling ? undefined : onClose}
      title="Cancel Reconciliation Run"
      showCloseButton={!cancelling}
      testId="bank-run-cancel-modal">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <p className="fs-12 mb-3">
          {runLabel
            ? `The reconciliation run for ${runLabel} will be cancelled.`
            : 'This reconciliation run will be cancelled.'}
        </p>

        <CommonInputFields
          name="reason"
          label="Reason"
          type="textarea"
          rows={3}
          maxLength={RESOLVE_TEXT_MAX}
          placeholder="Why is this run being cancelled?"
          required={true}
          disabled={cancelling}
          floatingLabel
          noBottomMargin
          errors={errors}
          control={control}
        />

        <ResolveFailureAlert
          failure={failure}
          fallback="The run could not be cancelled."
        />

        <div className="d-flex justify-content-end gap-2 mt-3">
          {/* Not "Cancel" - next to "Cancel Run" it would read as the same
              action. */}
          <Button
            type="button"
            variant="outline-secondary"
            disabled={cancelling}
            onClick={onClose}>
            Keep Run
          </Button>
          <Button
            type="submit"
            variant="danger"
            disabled={cancelling}
            data-testid="bank-run-cancel-submit">
            {cancelling ? 'Cancelling...' : 'Cancel Run'}
          </Button>
        </div>
      </form>
    </CommonModal>
  );
};

/**
 * "Cancel Run" on a bank run's summary card (user, 2026-10-12) - rendered by
 * BankRunSummaryCard when its caller passes `onCancelled`, so Bank
 * Reconciliation and Bank Run Details get the same button.
 *
 * Gated on Run Recon (7100): cancelling is the undo of running. `runLabel`
 * (account · period) names the run in the modal; `onCancelled` is where the
 * screen goes once the backend has accepted.
 */
const BankRunCancelButton = ({ runId, runLabel, onCancelled }) => {
  const { hasPermission } = useAccessPermission(
    AccountingComponentCode.RunReconciliation
  );

  const [isOpen, setIsOpen] = useState(false);

  if (!hasPermission || !runId) return null;

  return (
    <>
      <Button
        type="button"
        variant="outline-danger"
        size="sm"
        onClick={() => setIsOpen(true)}
        data-testid="bank-run-cancel">
        Cancel Run
      </Button>

      {isOpen && (
        <BankRunCancelModal
          runId={runId}
          runLabel={runLabel}
          onClose={() => setIsOpen(false)}
          onCancelled={onCancelled}
        />
      )}
    </>
  );
};

export default BankRunCancelButton;
