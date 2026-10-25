// --- third-party packages ---
import { useMemo } from 'react';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useGET from '@reconciliation/hooks/use-get.hook';
import usePut from '@reconciliation/hooks/use-put.hook';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';
import { matchingSettingsUpdateConfirmation } from '@reconciliation/Utils/confirmations';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import Loading from '@accounting/components/common/Loading';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { formatDateWithTime12H } from '@accounting/utilities/acc_dateFormatter';
import { notifySuccess } from '@accounting/utils/customToast';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

/**
 * Bounds from Swagger's `MatchingSettingsDto`. Mirrored here so a bad value is
 * caught under the field instead of coming back as a 400 toast.
 */
const MONTHS_BACKWARD = { min: 0, max: 60 };
const MONTHS_FORWARD = { min: 1, max: 60 };

const monthsField = (label, { min, max }) =>
  yup
    .number()
    // An emptied input is '' - without this it fails as "must be a number"
    // rather than "is required".
    .transform((value, original) =>
      original === '' || original === null ? undefined : value
    )
    .typeError(`${label} must be a number`)
    .required(`${label} is required`)
    .integer(`${label} must be a whole number of months`)
    .min(min, `${label} must be at least ${min}`)
    .max(max, `${label} must be at most ${max}`);

const matchingSettingsSchema = yup.object({
  glLookupMonthsBackward: monthsField('Months backward', MONTHS_BACKWARD),
  glLookupMonthsForward: monthsField('Months forward', MONTHS_FORWARD)
});

/**
 * Stored as STRINGS because `type: 'number'` inputs write `e.target.value`
 * back as a string. Seeding numbers would make retyping the original value
 * read as a change (6 !== '6'), and Save is gated on `isDirty`.
 */
const toInputValue = (value) =>
  value === null || value === undefined ? '' : String(value);

/**
 * Bank Reconciliation Settings - route `bank-reconciliation-settings`.
 *
 * GET and PUT on `BankReconciliationSetting/Matching`. The GET also reports
 * `isUsingDefaults` and `lastChangedDate`, shown read-only in the card header.
 *
 * View (0001) opens the page and reads the settings; Update (0003) saves them.
 * Until 2026-10-11 the page needed Update just to open.
 */
const BankReconciliationSettings = () => {
  const { hasViewPermission, hasUpdatePermission } = useAccessPermission();

  const {
    TITLE_TEXT,
    BANK_RECONCILIATION_SETTINGS_TITLE_TEXT,
    MATCHING_SETTINGS
  } = BREADCRUMB_TEXT.bankReconciliationSettings;

  const { data, isFetching, isError, error, refetch } = useGET(
    API.BANK_RECON_SETTING_MATCHING,
    null,
    hasViewPermission
  );

  const settings = data?.data ?? null;

  // Memoised on the response object, which React Query keeps stable until the
  // next fetch - a fresh object every render would make `values` reset the
  // form on every render.
  const formValues = useMemo(
    () => ({
      glLookupMonthsBackward: toInputValue(settings?.glLookupMonthsBackward),
      glLookupMonthsForward: toInputValue(settings?.glLookupMonthsForward)
    }),
    [settings]
  );

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(matchingSettingsSchema),
    // `values`, not just defaultValues: the form re-seeds itself whenever the
    // GET returns, including the refetch after a save.
    values: formValues
  });

  const onSaved = (message) => {
    notifySuccess(message || 'Threshold settings updated successfully');
    refetch();
  };

  const { mutate: saveSettings, isLoading: saving } = usePut(
    API.BANK_RECON_SETTING_MATCHING,
    onSaved
  );

  // `formData` is the resolver's CAST output, so both are numbers by now, and
  // this only runs once validation has passed - the confirmation never asks
  // about values that would be rejected. Payload built explicitly: the DTO
  // rejects additional properties.
  const onSubmit = async (formData) => {
    const { isConfirmed } = await matchingSettingsUpdateConfirmation({
      monthsBackward: formData.glLookupMonthsBackward,
      monthsForward: formData.glLookupMonthsForward
    });
    if (!isConfirmed) return;

    saveSettings({
      glLookupMonthsBackward: formData.glLookupMonthsBackward,
      glLookupMonthsForward: formData.glLookupMonthsForward
    });
  };

  if (!hasViewPermission) {
    return (
      <>
        <AccPageTitle
          motherMenu={TITLE_TEXT}
          activeMenu={BANK_RECONCILIATION_SETTINGS_TITLE_TEXT}
        />
        <UnauthorizedError />
      </>
    );
  }

  const renderStatus = () => {
    if (!settings) return null;
    // if (settings.isUsingDefaults) {
    //   return <span className="text-muted fs-12">Using system defaults</span>;
    // }
    return (
      <span className="text-muted fs-12">
        Last changed: {formatDateWithTime12H(settings.lastChangedDate) || 'N/A'}
      </span>
    );
  };

  const renderBody = () => {
    // Only a FIRST load shows the spinner. A refetch after saving keeps the
    // form on screen, so it does not flash empty.
    if (isFetching && !settings) return <Loading />;

    if (isError && !settings) {
      return (
        <div className="d-flex flex-column align-items-center gap-2 p-3">
          <p className="text-danger m-0">
            {error?.message || 'Could not load the matching settings.'}
          </p>
          <Button
            type="button"
            variant="outline-primary"
            size="sm"
            onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      );
    }

    return (
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="row g-3">
          <div className="col-12 col-md-6 col-xl-4">
            <CommonInputFields
              name="glLookupMonthsBackward"
              label="GL Lookup Months Backward"
              type="number"
              min={MONTHS_BACKWARD.min}
              max={MONTHS_BACKWARD.max}
              step={1}
              disabled={!hasUpdatePermission || saving}
              required={true}
              floatingLabel
              noBottomMargin
              errors={errors}
              control={control}
            />
            <small className="text-muted d-block mt-1">
              Months before a bank line&apos;s date to search the GL for a match
              ({MONTHS_BACKWARD.min}-{MONTHS_BACKWARD.max}).
            </small>
          </div>

          <div className="col-12 col-md-6 col-xl-4">
            <CommonInputFields
              name="glLookupMonthsForward"
              label="GL Lookup Months Forward"
              type="number"
              min={MONTHS_FORWARD.min}
              max={MONTHS_FORWARD.max}
              step={1}
              disabled={!hasUpdatePermission || saving}
              required={true}
              floatingLabel
              noBottomMargin
              errors={errors}
              control={control}
            />
            <small className="text-muted d-block mt-1">
              Months after a bank line&apos;s date to search the GL for a match
              ({MONTHS_FORWARD.min}-{MONTHS_FORWARD.max}).
            </small>
          </div>
        </div>

        <div className="d-flex flex-wrap justify-content-end gap-3 mt-3">
          <Button
            type="button"
            variant="danger"
            disabled={!isDirty || saving}
            onClick={() => reset(formValues)}
            title="Discard changes and show the saved values">
            Reset
          </Button>
          <Button
            type="submit"
            variant="success"
            // Gated on isDirty: nothing to update until a value changes.
            disabled={!isDirty || saving || !hasUpdatePermission}>
            {saving ? 'Updating...' : 'Update'}
          </Button>
        </div>
      </form>
    );
  };

  return (
    <>
      <AccPageTitle
        motherMenu={TITLE_TEXT}
        activeMenu={BANK_RECONCILIATION_SETTINGS_TITLE_TEXT}
      />

      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header border-bottom d-flex flex-wrap justify-content-between align-items-center gap-2">
              <h4 className="card-title mb-0">{MATCHING_SETTINGS}</h4>
              {renderStatus()}
            </div>
            <div className="card-body">{renderBody()}</div>
          </div>
        </div>
      </div>
    </>
  );
};

export default BankReconciliationSettings;
