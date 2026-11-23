// --- third-party packages ---
import { useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

// --- @reconciliation module ---
import ResolveFailureAlert from '@reconciliation/components/ResolveFailureAlert';
import usePost from '@reconciliation/hooks/use-post.hook';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import { notifySuccess } from '@accounting/utils/customToast';

// --- local ---
import { REMARK_MAX, failureDetailsOf } from '../utils/topUpRun';

const TopUpReasonModal = ({
  title,
  endpoint,
  buildPayload,
  submitLabel,
  busyLabel,
  dismissLabel = 'Cancel',
  placeholder,
  successFallback,
  failureFallback,
  reasonLabel = 'Reason',
  reasonRequired = true,
  submitVariant = 'primary',
  size,
  onClose,
  onDone,
  children
}) => {
  const schema = useMemo(() => {
    let reason = yup
      .string()
      .trim()
      .max(
        REMARK_MAX,
        `${reasonLabel} must be at most ${REMARK_MAX} characters`
      );
    if (reasonRequired) reason = reason.required(`${reasonLabel} is required`);
    return yup.object({ reason });
  }, [reasonLabel, reasonRequired]);

  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm({ resolver: yupResolver(schema), defaultValues: { reason: '' } });

  const [failure, setFailure] = useState(null);

  const { mutate, isLoading: saving } = usePost(
    endpoint,
    (message, data) => {
      notifySuccess(message || successFallback);
      onClose();
      onDone?.(data);
    },
    (error) => setFailure(failureDetailsOf(error?.response?.data))
  );

  const onSubmit = (values) => {
    setFailure(null);
    mutate(buildPayload(values.reason.trim()));
  };

  return (
    <CommonModal
      show={true}
      size={size}
      onClose={saving ? undefined : onClose}
      title={title}
      showCloseButton={!saving}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="fs-12 mb-3">{children}</div>

        <CommonInputFields
          name="reason"
          label={reasonLabel}
          type="textarea"
          rows={3}
          maxLength={REMARK_MAX}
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
            data-testid="topup-reason-submit">
            {saving ? busyLabel : submitLabel}
          </Button>
        </div>
      </form>
    </CommonModal>
  );
};

export default TopUpReasonModal;
