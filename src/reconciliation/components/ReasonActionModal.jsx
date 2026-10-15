// --- third-party packages ---
import { useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

// --- @reconciliation module ---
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
import { notifySuccess } from '@accounting/utils/customToast';

/**
 * The reason, capped at 1000 like every such DTO - required unless the caller
 * says otherwise (the approval workflow's notes are optional, 2026-10-15).
 */
const reasonSchema = (label, required) =>
  yup.object({ reason: trimmedText(label, { required }) });

/**
 * A POST that cannot go without a reason - Cancel Run
 * (`BankReconciliationRun/Cancel`, 2026-10-12) and deleting an uploaded
 * statement (`BankStatementUpload/Cancel`, 2026-10-12). Both DTOs take an id
 * plus `reason` (required, 1-1000 characters) and reject any other key, so
 * `buildPayload(reason)` returns the exact body; the reason it gets is
 * already trimmed.
 *
 * `children` say what is about to happen, above the Reason field. A refusal
 * is shown inside the modal, like the resolve modals, so the user can read it
 * and still change the reason. Success toasts the backend's message (or
 * `successFallback`), closes, then calls `onDone`.
 *
 * Callers mount it only while it is open, so every opening starts with an
 * empty reason and no stale refusal.
 *
 * `testIdPrefix` gives `<prefix>-modal` and `<prefix>-submit`.
 */
const ReasonActionModal = ({
  title,
  endpoint,
  buildPayload,
  submitLabel,
  busyLabel,
  dismissLabel = 'Cancel',
  placeholder,
  successFallback,
  failureFallback,
  testIdPrefix,
  onClose,
  onDone,
  // The workflow buttons (Submit / Approve / Send Back, 2026-10-15) reuse
  // this modal: an optional note, its own label, a non-red button.
  reasonRequired = true,
  reasonLabel = 'Reason',
  submitVariant = 'danger',
  children
}) => {
  const schema = useMemo(
    () => reasonSchema(reasonLabel, reasonRequired),
    [reasonLabel, reasonRequired]
  );

  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { reason: '' }
  });

  const [failure, setFailure] = useState(null);

  const onSuccess = (message) => {
    notifySuccess(message || successFallback);
    onClose();
    onDone?.();
  };

  const onError = (error) => {
    setFailure(toFailureDetails(error?.response?.data));
  };

  const { mutate, isLoading: saving } = usePost(endpoint, onSuccess, onError);

  const onSubmit = (values) => {
    setFailure(null);
    mutate(buildPayload(values.reason.trim()));
  };

  return (
    <CommonModal
      show={true}
      onClose={saving ? undefined : onClose}
      title={title}
      showCloseButton={!saving}
      testId={`${testIdPrefix}-modal`}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="fs-12 mb-3">{children}</div>

        <CommonInputFields
          name="reason"
          label={reasonLabel}
          type="textarea"
          rows={3}
          maxLength={RESOLVE_TEXT_MAX}
          placeholder={placeholder}
          required={reasonRequired}
          disabled={saving}
          floatingLabel
          noBottomMargin
          errors={errors}
          control={control}
        />

        <ResolveFailureAlert failure={failure} fallback={failureFallback} />

        <div className="d-flex justify-content-end gap-2 mt-3">
          <Button
            type="button"
            variant="outline-secondary"
            disabled={saving}
            onClick={onClose}>
            {dismissLabel}
          </Button>
          <Button
            type="submit"
            variant={submitVariant}
            disabled={saving}
            data-testid={`${testIdPrefix}-submit`}>
            {saving ? busyLabel : submitLabel}
          </Button>
        </div>
      </form>
    </CommonModal>
  );
};

export default ReasonActionModal;
