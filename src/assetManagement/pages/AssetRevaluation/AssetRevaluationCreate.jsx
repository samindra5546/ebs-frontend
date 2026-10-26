// --- third-party packages ---
import React, { useEffect, useMemo, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { useFieldArray, useForm } from 'react-hook-form';
import { BsArrowLeft, BsCheckLg, BsFileEarmarkText } from 'react-icons/bs';
import { useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import usePost from '@assetManagement/hooks/use-post.hook';
import useGroupPartyOptions, {
  GROUP_PARTY
} from '@assetManagement/hooks/useGroupPartyOptions';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { useUserContext } from '@/context/UserProvider';
import { getActiveBranch } from '@/utilities/localStorage';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { notifySuccess } from '@accounting/utils/customToast';
import useLoadingToast from '@accounting/utils/useLoadingToast';

// --- local ---
import { toRegistrationOptions } from '../AssetDisposal/AssetDisposal.config';
import {
  buildRevaluationPayload,
  hasImprovementUnit,
  isSameEnum,
  normalizeRevaluationVoucher,
  resolveRevaluationEnums,
  toRevaluationUnitOptions
} from './AssetRevaluation.config';
import assetRevaluationSchema from './assetRevaluationSchema';
import AssetRevaluationPreviewModal from './components/AssetRevaluationPreviewModal';
import RevaluationUnitLines from './components/RevaluationUnitLines';
import useRevaluationEnumOptions from './useRevaluationEnumOptions';

const buildDefaultValues = () => ({
  assetGroupId: '',
  assetRegistrationId: '',
  units: [],
  revaluationDate: new Date(),
  supplierId: '',
  revaluationReason: ''
});

const StepBadge = ({ number, done }) => (
  <span
    className="d-inline-flex align-items-center justify-content-center rounded-circle fw-semibold flex-shrink-0"
    style={{
      width: '2rem',
      height: '2rem',
      background: done ? 'var(--primary)' : 'var(--card-bg)',
      color: done ? 'var(--on-primary)' : 'var(--primary)',
      border: '2px solid var(--primary)'
    }}>
    {done ? <BsCheckLg size={16} /> : number}
  </span>
);

const StepSection = ({ number, title, subtitle, done, children }) => (
  <div className="border rounded p-3 mb-3">
    <div className="d-flex align-items-center gap-3 mb-4">
      <StepBadge number={number} done={done} />
      <div>
        <h5 className="mb-0">{title}</h5>
        {subtitle && <small className="text-muted">{subtitle}</small>}
      </div>
    </div>
    {children}
  </div>
);

const AssetRevaluationCreate = () => {
  const navigate = useNavigate();
  const { userData } = useUserContext();
  const { hasAddPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, CREATE } = BREADCRUMB_TEXT.assetRevaluation;

  const [previewData, setPreviewData] = useState(null);
  const [previewVoucher, setPreviewVoucher] = useState(null);
  const [pendingPayload, setPendingPayload] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  const typeOptions = useRevaluationEnumOptions(
    API.ASSET_REVALUATION_TYPE_DROPDOWN,
    hasAddPermission
  );
  const basisOptions = useRevaluationEnumOptions(
    API.ASSET_VALUATION_BASIS_DROPDOWN,
    hasAddPermission
  );

  const enums = useMemo(
    () => resolveRevaluationEnums({ basisOptions }),
    [basisOptions]
  );
  const { overPriceValue, underPriceValue, valueAdjustmentValue } = enums;

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    trigger,
    clearErrors,
    formState: { errors, isSubmitted }
  } = useForm({
    resolver: yupResolver(assetRevaluationSchema),
    defaultValues: buildDefaultValues(),
    context: enums
  });

  const assetGroupId = watch('assetGroupId');
  const assetRegistrationId = watch('assetRegistrationId');
  const supplierId = watch('supplierId');
  const units = watch('units') ?? [];

  const unitFieldArray = useFieldArray({ control, name: 'units' });
  const isAssetStepDone = unitFieldArray.fields.length > 0;
  const needsSupplier = hasImprovementUnit(units, enums.improvementValue);

  const { data: assetGroupRes } = useGET(
    API.ASSET_GROUP_DROPDOWN,
    null,
    hasAddPermission
  );
  const assetGroupOptions = assetGroupRes?.data ?? [];

  const { data: registrationRes, isLoading: registrationLoading } = useGET(
    API.DISPOSABLE_ASSET_REGISTRATION_DROPDOWN,
    { assetGroupId },
    Boolean(assetGroupId) && hasAddPermission
  );
  const registrationOptions = useMemo(
    () => toRegistrationOptions(registrationRes?.data),
    [registrationRes]
  );
  const selectedRegistration = registrationOptions.find(
    (option) => String(option?.id) === String(assetRegistrationId)
  );
  const assetName =
    selectedRegistration?.assetName ?? selectedRegistration?.displayLabel ?? '';

  const { data: unitRes, isLoading: unitLoading } = useGET(
    API.DISPOSABLE_ASSET_UNIT_DROPDOWN,
    { assetRegistrationId },
    Boolean(assetRegistrationId) && hasAddPermission
  );
  const unitOptions = useMemo(
    () => toRevaluationUnitOptions(unitRes?.data),
    [unitRes]
  );

  const {
    reconGlId,
    options: supplierOptions,
    isLoading: supplierLoading,
    placeholder: supplierPlaceholder
  } = useGroupPartyOptions(GROUP_PARTY.SUPPLIER, assetGroupId, {
    groupEnabled: hasAddPermission,
    partyEnabled: needsSupplier
  });

  useEffect(() => {
    if (needsSupplier || !supplierId) return;
    setValue('supplierId', '');
    clearErrors('supplierId');
  }, [needsSupplier, supplierId, setValue, clearErrors]);

  const handleAssetGroupChange = () => {
    setValue('supplierId', '');
    setValue('assetRegistrationId', '');
    unitFieldArray.replace([]);
  };

  const handleRegistrationChange = () => {
    unitFieldArray.replace([]);
  };

  const handleTypeChange = (index) => (option) => {
    const basisName = `units.${index}.valuationBasis`;
    if (isSameEnum(option?.value, underPriceValue)) {
      setValue(basisName, valueAdjustmentValue ?? '');
    } else if (!option) {
      setValue(basisName, '');
    }
    if (isSubmitted) {
      trigger([basisName, `units.${index}.revaluationAmount`]);
    }
  };

  const fnClear = () => {
    reset(buildDefaultValues());
    setPreviewData(null);
    setPreviewVoucher(null);
    setPendingPayload(null);
  };

  const onPreviewSuccess = (_message, data) => {
    setPreviewData(data ?? null);
    setPreviewVoucher(
      normalizeRevaluationVoucher(data, pendingPayload?.revaluationDate)
    );
    setShowPreview(true);
  };

  const { mutate: previewRevaluation, isLoading: previewInProgress } = usePost(
    API.ASSET_REVALUATION_PREVIEW,
    onPreviewSuccess
  );

  const onSubmitSuccess = (message) => {
    notifySuccess(message || 'Asset revaluated successfully');
    setShowPreview(false);
    navigate(-1);
  };

  const { mutate: submitRevaluation, isLoading: submitInProgress } = usePost(
    API.ASSET_REVALUATION_SUBMIT,
    onSubmitSuccess
  );

  useLoadingToast(previewInProgress, 'Generating preview...');
  useLoadingToast(submitInProgress, 'Submitting...');

  const onPreview = (data) => {
    const payload = buildRevaluationPayload({ ...data, reconGlId }, enums);
    setPendingPayload(payload);
    previewRevaluation(payload);
  };

  const handleConfirmSubmit = () => {
    if (pendingPayload) submitRevaluation(pendingPayload);
  };

  const assetFields = [
    {
      label: 'Asset Group',
      name: 'assetGroupId',
      type: 'searchableDropdown',
      options: assetGroupOptions,
      labelKey: 'assetGroupName',
      valueKey: 'id',
      isClearable: true,
      placeholder: 'Select Asset Group',
      required: true,
      optionMaxWidth: '100%',
      onChangeHandler: handleAssetGroupChange
    },
    {
      label: 'Asset Registration',
      name: 'assetRegistrationId',
      type: 'searchableDropdown',
      options: registrationOptions,
      labelKey: 'displayLabel',
      valueKey: 'id',
      isLoading: Boolean(assetGroupId) && registrationLoading,
      readOnly: !assetGroupId,
      placeholder: !assetGroupId
        ? 'Select asset group first'
        : registrationLoading
          ? 'Loading...'
          : registrationOptions.length
            ? 'Search asset registration'
            : 'No asset in this group',
      required: true,
      isClearable: true,
      optionMaxWidth: '100%',
      onChangeHandler: handleRegistrationChange
    }
  ];

  const detailFields = [
    {
      label: 'Revaluation Date',
      name: 'revaluationDate',
      type: 'datePicker',
      required: true
    },
    {
      label: 'Supplier',
      name: 'supplierId',
      type: 'searchableDropdown',
      options: supplierOptions,
      labelKey: 'displayLabel',
      valueKey: 'id',
      isLoading: needsSupplier && supplierLoading,
      isClearable: true,
      readOnly: !needsSupplier || !reconGlId,
      placeholder: needsSupplier
        ? supplierPlaceholder
        : 'Only for an improvement cost',
      required: needsSupplier,
      optionMaxWidth: '100%'
    }
  ];

  const reasonField = {
    label: 'Revaluation Reason',
    name: 'revaluationReason',
    type: 'textarea',
    placeholder:
      'Enter reason for revaluation (e.g. market price adjustment based on valuation report)',
    required: true,
    maxLength: 1000
  };

  const renderField = (field) => (
    <CommonInputFields
      key={field.name}
      control={control}
      errors={errors}
      floatingLabel
      {...field}
    />
  );

  const inProgress = previewInProgress || submitInProgress;

  return (
    <>
      <AccPageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={ACTIVE_MENU}
        subMenus={[CREATE]}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h4 className="card-title">Create Asset Revaluation</h4>
              <button
                type="button"
                className="btn btn-primary btn-sm d-inline-flex align-items-center gap-2"
                onClick={() => navigate(-1)}>
                <BsArrowLeft size={18} /> Back to List
              </button>
            </div>

            <div className="card-body">
              {!hasAddPermission ? (
                <UnauthorizedError />
              ) : (
                <form onSubmit={handleSubmit(onPreview)}>
                  <StepSection
                    number={1}
                    title="Select Assets for Revaluation"
                    subtitle="Narrow by group and registration, then pick the assets and set the valuation for each"
                    done={isAssetStepDone}>
                    <div className="row">
                      {assetFields.map((field) => (
                        <div className="col-md-6" key={field.name}>
                          {renderField(field)}
                        </div>
                      ))}
                    </div>
                    <RevaluationUnitLines
                      key={assetRegistrationId || 'no-registration'}
                      control={control}
                      errors={errors}
                      fieldArray={unitFieldArray}
                      units={units}
                      unitOptions={unitOptions}
                      typeOptions={typeOptions}
                      basisOptions={basisOptions}
                      enums={enums}
                      onTypeChange={handleTypeChange}
                      disabled={!assetRegistrationId}
                      isLoading={Boolean(assetRegistrationId) && unitLoading}
                      fallbackAssetName={assetName}
                      error={
                        errors.units?.message ?? errors.units?.root?.message
                      }
                    />
                  </StepSection>

                  <StepSection
                    number={2}
                    title="Revaluation Details"
                    subtitle="When and why the asset value is changing"
                    done={false}>
                    <div className="row">
                      {detailFields.map((field) => (
                        <div className="col-md-6" key={field.name}>
                          {renderField(field)}
                        </div>
                      ))}
                      <div className="col-12">{renderField(reasonField)}</div>
                    </div>

                    <div
                      className="d-flex align-items-start gap-2 rounded border p-2 small"
                      style={{ background: 'var(--table-row-muted-bg)' }}>
                      <BsFileEarmarkText className="mt-1 flex-shrink-0" />
                      <span>
                        On submit, the system will automatically create a{' '}
                        <strong>Journal Voucher in Unposted state</strong>{' '}
                        reflecting the revaluation. You can review and post it
                        from the Voucher List.
                      </span>
                    </div>
                  </StepSection>

                  <div className="d-flex justify-content-center gap-3 mt-4">
                    <Button
                      type="button"
                      variant="danger"
                      onClick={fnClear}
                      disabled={inProgress}>
                      Clear
                    </Button>
                    <Button
                      type="submit"
                      variant="success"
                      disabled={inProgress || !isAssetStepDone}>
                      Preview
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      <AssetRevaluationPreviewModal
        show={showPreview}
        onClose={() => setShowPreview(false)}
        preview={previewData}
        voucher={previewVoucher}
        currencyCode={getActiveBranch()?.currencyCode ?? ''}
        userName={userData?.userName ?? ''}
        onConfirm={handleConfirmSubmit}
        inProgress={submitInProgress}
        canSubmit={hasAddPermission}
      />
    </>
  );
};

export default AssetRevaluationCreate;
