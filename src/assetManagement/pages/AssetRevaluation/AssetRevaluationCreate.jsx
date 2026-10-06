// --- third-party packages ---
import React, { useEffect, useMemo, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import {
  BsArrowLeft,
  BsBoxSeam,
  BsCheckLg,
  BsFileEarmarkText,
  BsGraphUpArrow
} from 'react-icons/bs';
import { MdDeleteOutline } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import usePost from '@assetManagement/hooks/use-post.hook';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';
import formatAmountInput from '@assetManagement/Utils/formatAmountInput';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { useUserContext } from '@/context/UserProvider';
import { getActiveBranch } from '@/utilities/localStorage';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonTable from '@accounting/components/common/CommonTable';
import useAccountingGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { notifySuccess } from '@accounting/utils/customToast';
import amountFormatter from '@accounting/utils/other-text';
import useLoadingToast from '@accounting/utils/useLoadingToast';

// --- local ---
import { toRegistrationOptions } from '../AssetDisposal/AssetDisposal.config';
import AssetDisposalVoucherPreviewModal from '../AssetDisposal/components/AssetDisposalVoucherPreviewModal';
import { toSupplierOptions } from '../AssetMaintenance/AssetMaintenance.config';
import {
  buildRevaluationPayload,
  buildUnitRow,
  formatAmountOrDash,
  hasImprovementUnit,
  isSameEnum,
  normalizeRevaluationVoucher,
  resolveRevaluationEnums,
  signedChange,
  toRevaluationUnitOptions,
  updatedValueOf
} from './AssetRevaluation.config';
import assetRevaluationSchema from './assetRevaluationSchema';
import useRevaluationEnumOptions from './useRevaluationEnumOptions';

const INCREASE_COLOR = '#1f9d63';
const DECREASE_COLOR = '#e04552';

const buildDefaultValues = () => ({
  assetGroupId: '',
  assetRegistrationId: '',
  assetRegistrationDetailIds: [],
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

const StepSection = ({ number, title, subtitle, done, action, children }) => (
  <div className="border rounded p-3 mb-3">
    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
      <div className="d-flex align-items-center gap-3">
        <StepBadge number={number} done={done} />
        <div>
          <h5 className="mb-0">{title}</h5>
          {subtitle && <small className="text-muted">{subtitle}</small>}
        </div>
      </div>
      {action}
    </div>
    {children}
  </div>
);

const changeColor = (amount) => {
  if (amount > 0) return INCREASE_COLOR;
  if (amount < 0) return DECREASE_COLOR;
  return undefined;
};

const formatSigned = (amount) => {
  const sign = amount > 0 ? '+' : amount < 0 ? '−' : '';
  return `${sign}${amountFormatter(Math.abs(amount))}`;
};

const AssetRevaluationCreate = () => {
  const navigate = useNavigate();
  const { userData } = useUserContext();
  const { hasAddPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, CREATE } = BREADCRUMB_TEXT.assetRevaluation;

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
    () => resolveRevaluationEnums({ typeOptions, basisOptions }),
    [typeOptions, basisOptions]
  );
  const { overPriceValue, underPriceValue, valueAdjustmentValue } = enums;

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    getValues,
    watch,
    trigger,
    formState: { errors, isSubmitted }
  } = useForm({
    resolver: yupResolver(assetRevaluationSchema),
    defaultValues: buildDefaultValues(),
    context: enums
  });

  const assetGroupId = watch('assetGroupId');
  const assetRegistrationId = watch('assetRegistrationId');
  const selectedUnits = watch('assetRegistrationDetailIds');
  const units = watch('units') ?? [];

  const isAssetStepDone = selectedUnits?.length > 0;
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

  const { data: supplierRes, isLoading: supplierLoading } = useAccountingGET(
    ACCOUNTING_API.SUPPLIER_DD,
    null,
    hasAddPermission && needsSupplier
  );
  const supplierOptions = useMemo(
    () => toSupplierOptions(supplierRes?.data),
    [supplierRes]
  );

  useEffect(() => {
    const current = getValues('units') ?? [];
    const next = (selectedUnits ?? []).map(
      (option) =>
        current.find(
          (unit) =>
            String(unit?.assetRegistrationDetailId) === String(option?.value)
        ) ?? buildUnitRow(option)
    );
    const unchanged =
      next.length === current.length &&
      next.every((unit, index) => unit === current[index]);
    if (!unchanged) setValue('units', next);
  }, [selectedUnits, getValues, setValue]);

  const handleAssetGroupChange = () => {
    setValue('assetRegistrationId', '');
    setValue('assetRegistrationDetailIds', []);
  };

  const handleRegistrationChange = () => {
    setValue('assetRegistrationDetailIds', []);
  };

  const handleRemoveUnit = (detailId) => {
    setValue(
      'assetRegistrationDetailIds',
      (getValues('assetRegistrationDetailIds') ?? []).filter(
        (option) => String(option?.value) !== String(detailId)
      )
    );
  };

  const handleTypeChange = (index) => (option) => {
    const basisName = `units.${index}.valuationBasis`;
    if (isSameEnum(option?.value, overPriceValue)) {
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
    setPreviewVoucher(null);
    setPendingPayload(null);
  };

  const onPreviewSuccess = (_message, data) => {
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
    const payload = buildRevaluationPayload(data, enums);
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
    },
    {
      label: 'Asset',
      name: 'assetRegistrationDetailIds',
      type: 'searchableMultiselectDropdown',
      options: unitOptions,
      disabled: !assetRegistrationId,
      isLoading: Boolean(assetRegistrationId) && unitLoading,
      overrideStrings: {
        selectSomeItems: !assetRegistrationId
          ? 'Select asset registration first'
          : 'Select Asset',
        allItemsAreSelected: 'All assets are selected',
        noOptions: 'No asset found'
      },
      required: true
    }
  ];

  const unitHeadings = [
    { label: 'Asset Code', key: 'unitCode' },
    {
      label: 'Asset Name',
      key: 'assetName',
      render: () => assetName || '-'
    },
    {
      label: 'Previous Value',
      key: 'previousValue',
      className: 'text-end',
      render: (value) => formatAmountOrDash(value)
    },
    {
      label: 'Revaluation Type',
      key: 'revaluationType',
      render: (_value, unit) => (
        <div style={{ minWidth: '10rem' }}>
          <CommonInputFields
            control={control}
            errors={errors}
            nestedData
            noBottomMargin
            type="searchableDropdown"
            name={`units.${unit.rowIndex}.revaluationType`}
            options={typeOptions}
            labelKey="name"
            valueKey="value"
            isClearable
            placeholder="Select Type"
            onChangeHandler={handleTypeChange(unit.rowIndex)}
          />
        </div>
      )
    },
    {
      label: 'Basis',
      key: 'valuationBasis',
      render: (_value, unit) => {
        const isUnderPrice = isSameEnum(unit?.revaluationType, underPriceValue);
        const isOverPrice = isSameEnum(unit?.revaluationType, overPriceValue);
        return (
          <div style={{ minWidth: '11rem' }}>
            <CommonInputFields
              control={control}
              errors={errors}
              nestedData
              noBottomMargin
              type="searchableDropdown"
              name={`units.${unit.rowIndex}.valuationBasis`}
              options={basisOptions}
              labelKey="name"
              valueKey="value"
              readOnly={!isUnderPrice}
              isClearable={isUnderPrice}
              placeholder={
                isUnderPrice || isOverPrice
                  ? 'Select Basis'
                  : 'Select type first'
              }
            />
          </div>
        );
      }
    },
    {
      label: 'Added / Decline',
      key: 'revaluationAmount',
      render: (_value, unit) => {
        const change = signedChange(unit, enums);
        const sign = isSameEnum(unit?.revaluationType, overPriceValue)
          ? '−'
          : isSameEnum(unit?.revaluationType, underPriceValue)
            ? '+'
            : '';
        return (
          <div
            className="d-flex align-items-start gap-2"
            style={{ minWidth: '10rem' }}>
            <span
              className="fw-bold pt-2 text-center"
              style={{ width: '0.75rem', color: changeColor(change) }}>
              {sign}
            </span>
            <div className="flex-grow-1">
              <CommonInputFields
                control={control}
                errors={errors}
                nestedData
                noBottomMargin
                type="text"
                name={`units.${unit.rowIndex}.revaluationAmount`}
                placeholder="0.00"
                style={{ textAlign: 'right' }}
                onChangeCustom={formatAmountInput}
              />
            </div>
          </div>
        );
      }
    },
    {
      label: 'Updated Value',
      key: 'updatedValue',
      className: 'text-end',
      render: (_value, unit) => {
        const updated = updatedValueOf(unit, enums);
        return (
          <span
            className="fw-semibold"
            style={{ color: changeColor(signedChange(unit, enums)) }}>
            {formatAmountOrDash(updated)}
          </span>
        );
      }
    },
    {
      label: 'Action',
      key: 'action',
      className: 'text-center',
      render: (_value, unit) => (
        <button
          type="button"
          className="btn btn-danger btn-xs sharp"
          title="Remove"
          onClick={() => handleRemoveUnit(unit.assetRegistrationDetailId)}>
          <MdDeleteOutline size={16} />
        </button>
      )
    }
  ];

  const unitRows = units.map((unit, index) => ({
    ...unit,
    id: unit?.assetRegistrationDetailId,
    rowIndex: index
  }));

  const netChange = units.reduce(
    (sum, unit) => sum + signedChange(unit, enums),
    0
  );

  const detailFields = [
    {
      label: 'Revaluation Date',
      name: 'revaluationDate',
      type: 'datePicker',
      required: true
    },
    ...(needsSupplier
      ? [
          {
            label: 'Supplier',
            name: 'supplierId',
            type: 'searchableDropdown',
            options: supplierOptions,
            labelKey: 'displayLabel',
            valueKey: 'id',
            isLoading: supplierLoading,
            isClearable: true,
            placeholder: supplierLoading ? 'Loading...' : 'Select Supplier',
            required: true,
            optionMaxWidth: '100%'
          }
        ]
      : [])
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
                    subtitle="Pick the asset group, the asset registration and the assets to revalue"
                    done={isAssetStepDone}>
                    <div className="row">
                      {assetFields.map((field) => (
                        <div className="col-lg-4 col-md-6" key={field.name}>
                          {renderField(field)}
                        </div>
                      ))}
                    </div>
                  </StepSection>

                  <StepSection
                    number={2}
                    title={`Selected for Revaluation (${units.length})`}
                    subtitle={
                      isAssetStepDone
                        ? 'Set the valuation type, basis and amount for each unit'
                        : 'Complete step 1 to continue'
                    }
                    done={false}
                    action={
                      isAssetStepDone && (
                        <div className="d-flex align-items-center gap-2 small">
                          <BsBoxSeam className="text-muted" />
                          <span className="text-muted">Net change</span>
                          <span
                            className="fw-bold"
                            style={{ color: changeColor(netChange) }}>
                            {formatSigned(netChange)}
                          </span>
                        </div>
                      )
                    }>
                    {isAssetStepDone ? (
                      <CommonTable
                        headings={unitHeadings}
                        data={unitRows}
                        isLoading={false}
                        page={1}
                        size={unitRows.length || 1}
                        disablePagination
                      />
                    ) : (
                      <div className="d-flex align-items-center gap-2 text-muted py-3">
                        <BsGraphUpArrow size={20} />
                        Select at least one Asset to set its revaluation.
                      </div>
                    )}
                  </StepSection>

                  <StepSection
                    number={3}
                    title="Revaluation Details"
                    subtitle="When and why the assets are revalued"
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

      <AssetDisposalVoucherPreviewModal
        show={showPreview}
        onClose={() => setShowPreview(false)}
        voucher={previewVoucher}
        currencyCode={getActiveBranch()?.currencyCode ?? ''}
        userName={userData?.userName ?? ''}
        onConfirm={handleConfirmSubmit}
        inProgress={submitInProgress}
        canSubmit={hasAddPermission}
        title="Revaluation Voucher Preview"
        pdfFileName="Asset Revaluation Voucher"
        emptyMessage="No voucher was generated for this revaluation."
      />
    </>
  );
};

export default AssetRevaluationCreate;
