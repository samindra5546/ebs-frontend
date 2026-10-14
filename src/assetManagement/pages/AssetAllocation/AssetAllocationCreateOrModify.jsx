// --- third-party packages ---
import { useEffect, useMemo, useRef, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Spinner } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import {
  BsArrowLeft,
  BsBoxSeam,
  BsPersonBadge,
  BsUpcScan
} from 'react-icons/bs';
import { MdOutlineEventNote } from 'react-icons/md';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import usePost from '@assetManagement/hooks/use-post.hook';
import usePut from '@assetManagement/hooks/use-put.hook';
import ASSET_TYPE_OPTIONS from '@assetManagement/Utils/asset_type';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import useAccountingGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { notifySuccess } from '@accounting/utils/customToast';
import useLoadingToast from '@accounting/utils/useLoadingToast';

// --- local ---
import {
  toRegistrationOptions,
  toUnitOptions
} from '../AssetDisposal/AssetDisposal.config';
import AssetBarcodeModal from '../AssetRegistration/components/AssetBarcodeModal';
import { ALLOCATION_STATUS, nameWithCode } from './AssetAllocation.config';
import assetAllocationSchema from './assetAllocationSchema';
import useAllocationStatusOptions from './useAllocationStatusOptions';

const EMPTY_ASSET = {
  registeredAssetCode: '',
  assetName: '',
  assetRegistrationDetailId: ''
};

const savedDetailId = (info) =>
  info?.assetRegistrationDetailID ?? info?.assetRegistrationDetailId ?? '';

const registrationCode = (option) =>
  option?.assetCode ?? option?.assetRegistrationCode ?? option?.code ?? '';

const DEFAULT_VALUES = {
  employeeId: '',
  employeeName: '',
  employeeCode: '',
  assetType: '',
  assetGroupId: '',
  assetInfoId: '',
  assetRegistrationDetailId: '',
  registeredAssetCode: '',
  assetName: '',
  assetAllocationStart: '',
  assetAllocationEnd: '',
  location: '',
  status: ALLOCATION_STATUS.ALLOCATED
};

const parseDateOnly = (value) => {
  if (!value) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return '';
  const [, year, month, day] = match;
  return new Date(Number(year), Number(month) - 1, Number(day));
};

const toIsoOrNull = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}T00:00:00.000Z`;
};

const buildEditValues = (info = {}) => ({
  ...DEFAULT_VALUES,
  employeeId: info?.employeeId ?? '',
  employeeName: info?.employeeName ?? '',
  employeeCode: info?.employeeCode ?? '',
  assetType: info?.assetType ?? '',
  assetGroupId: info?.assetGroupId ?? '',
  assetInfoId: info?.assetRegistrationId ?? '',
  registeredAssetCode: info?.registeredAssetCode ?? '',
  assetName: info?.assetName ?? '',
  assetRegistrationDetailId: savedDetailId(info),
  assetAllocationStart: parseDateOnly(info?.assetAllocationStart),
  assetAllocationEnd: parseDateOnly(info?.assetAllocationEnd),
  location: info?.location ?? '',
  status: info?.status ?? ALLOCATION_STATUS.ALLOCATED
});

const SectionCard = ({ icon, title, subtitle, children }) => (
  <div className="border rounded p-3 h-100">
    <div className="d-flex align-items-center gap-2 mb-4">
      <span
        className="d-inline-flex align-items-center justify-content-center rounded"
        style={{
          width: '2.25rem',
          height: '2.25rem',
          background: 'var(--primary)',
          color: 'var(--on-primary)'
        }}>
        {icon}
      </span>
      <div>
        <h5 className="mb-0">{title}</h5>
        {subtitle && <small className="text-muted">{subtitle}</small>}
      </div>
    </div>
    {children}
  </div>
);

const SelectedAssetCard = ({
  assetName,
  assetCode,
  unitCode,
  onPrintBarcode,
  error
}) => (
  <div className="mb-3">
    <div
      className={`rounded p-3 d-flex align-items-center gap-3 border ${error ? 'border-danger' : ''}`}
      style={{ background: 'var(--body-bg)', minHeight: '4.5rem' }}>
      {assetCode || assetName ? (
        <>
          <BsBoxSeam size={24} style={{ color: 'var(--primary)' }} />
          <div className="flex-grow-1" style={{ minWidth: 0 }}>
            <div className="fw-semibold text-break">{assetName || '-'}</div>
            <small className="text-muted d-block">
              Code: {assetCode || '-'}
            </small>
            {unitCode && (
              <small className="text-muted d-block">
                Asset ID: <span className="fw-semibold">{unitCode}</span>
              </small>
            )}
          </div>
          <button
            type="button"
            className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-2 flex-shrink-0"
            data-testid="allocation-barcode-open"
            disabled={!unitCode}
            title={unitCode ? undefined : 'Pick an Asset to print its barcode'}
            onClick={onPrintBarcode}>
            <BsUpcScan size={16} /> Print Barcode
          </button>
        </>
      ) : (
        <span className="text-muted">
          Select an Asset Type, Asset Group, Asset Registration and Asset to
          pick the asset
        </span>
      )}
    </div>
    {error && <small className="text-danger">{error}</small>}
  </div>
);

const AssetAllocationCreateOrModify = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const MODE = location.state?.mode === 'update' ? 'update' : 'create';
  const isUpdate = MODE === 'update';
  const rowInfo = location.state?.data ?? {};
  const allocationId = rowInfo?.id;

  const { hasAddPermission, hasUpdatePermission } = useAccessPermission();
  const canAccess = isUpdate ? hasUpdatePermission : hasAddPermission;

  const { MOTHER_MENU, ACTIVE_MENU, CREATE, UPDATE } =
    BREADCRUMB_TEXT.assetAllocation;

  const [selectedAssetType, setSelectedAssetType] = useState('');
  const [selectedAssetGroupId, setSelectedAssetGroupId] = useState('');
  const [selectedRegistrationId, setSelectedRegistrationId] = useState('');
  const originalAssetRef = useRef(EMPTY_ASSET);
  const [showBarcode, setShowBarcode] = useState(false);

  const { data: allocationRes, isLoading: allocationLoading } = useGET(
    `${API.ASSET_ALLOCATION_GET}/${allocationId}`,
    null,
    isUpdate && Boolean(allocationId) && canAccess
  );

  const statusOptions = useAllocationStatusOptions(canAccess);

  const { data: assetGroupRes, isLoading: assetGroupLoading } = useGET(
    API.ASSET_REGISTRATION_ASSET_GROUP_DROPDOWN,
    { assetType: selectedAssetType },
    Boolean(selectedAssetType) && canAccess
  );
  const assetGroupOptions = assetGroupRes?.data ?? [];

  const { data: registrationRes, isLoading: registrationLoading } = useGET(
    API.DISPOSABLE_ASSET_REGISTRATION_DROPDOWN,
    { assetGroupId: selectedAssetGroupId },
    Boolean(selectedAssetGroupId) && canAccess
  );
  const registrationOptions = useMemo(
    () => toRegistrationOptions(registrationRes?.data),
    [registrationRes]
  );

  const { data: unitRes, isLoading: unitLoading } = useGET(
    API.DISPOSABLE_ASSET_UNIT_DROPDOWN,
    { assetRegistrationId: selectedRegistrationId },
    Boolean(selectedRegistrationId) && canAccess
  );
  const unitOptions = useMemo(() => toUnitOptions(unitRes?.data), [unitRes]);

  const { data: employeeRes, isLoading: employeeLoading } = useAccountingGET(
    ACCOUNTING_API.EMPLOYEE_DD,
    null,
    canAccess
  );
  const employeeOptions = useMemo(
    () =>
      (employeeRes?.data ?? []).map((employee) => {
        const employeeId = employee?.employeeId ?? employee?.id ?? '';
        const employeeName = employee?.employeeName ?? employee?.name ?? '';
        const employeeCode = employee?.employeeCode ?? employee?.code ?? '';
        return {
          ...employee,
          employeeId,
          employeeName,
          employeeCode,
          displayLabel: nameWithCode(employeeName, employeeCode)
        };
      }),
    [employeeRes]
  );

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(assetAllocationSchema),
    defaultValues: DEFAULT_VALUES,
    context: { isUpdate }
  });

  const editInfo = allocationRes?.data ?? (rowInfo?.id ? rowInfo : null);

  // Update: point the Type -> Group -> Registration cascade at the saved asset
  // so each dropdown loads its options and shows the saved choice. Stays blank
  // when the response does not carry these ids.
  const applySavedCascade = (info) => {
    setSelectedAssetType(info?.assetType ?? '');
    setSelectedAssetGroupId(info?.assetGroupId ?? '');
    setSelectedRegistrationId(info?.assetRegistrationId ?? '');
  };

  useEffect(() => {
    if (!isUpdate || !editInfo?.id) return;

    originalAssetRef.current = {
      registeredAssetCode: editInfo?.registeredAssetCode ?? '',
      assetName: editInfo?.assetName ?? '',
      assetRegistrationDetailId: savedDetailId(editInfo)
    };
    reset(buildEditValues(editInfo));
    applySavedCascade(editInfo);
  }, [allocationRes, isUpdate]);

  const applyAsset = (
    { registeredAssetCode, assetName, assetRegistrationDetailId },
    validate = false
  ) => {
    const options = validate ? { shouldValidate: true } : {};
    setValue('registeredAssetCode', registeredAssetCode ?? '', options);
    setValue('assetName', assetName ?? '', options);
    setValue('assetRegistrationDetailId', assetRegistrationDetailId ?? '');
  };

  const restoreOriginalAsset = () => {
    setSelectedRegistrationId('');
    setValue('assetInfoId', '');
    applyAsset(originalAssetRef.current);
  };

  const handleEmployeeChange = (option) => {
    setValue('employeeName', option?.employeeName ?? '');
    setValue('employeeCode', option?.employeeCode ?? '');
  };

  const handleAssetTypeChange = (option) => {
    setSelectedAssetType(option?.value ?? '');
    setSelectedAssetGroupId('');
    setValue('assetGroupId', '');
    restoreOriginalAsset();
  };

  const handleAssetGroupChange = (option) => {
    setSelectedAssetGroupId(option?.id ?? '');
    restoreOriginalAsset();
  };

  const handleAssetInfoChange = (option) => {
    setSelectedRegistrationId(option?.id ?? '');
    if (!option?.id) {
      applyAsset(originalAssetRef.current, true);
      return;
    }
    applyAsset(
      {
        registeredAssetCode: registrationCode(option),
        assetName: option?.assetName ?? option?.name ?? '',
        assetRegistrationDetailId: ''
      },
      true
    );
  };

  const fnClear = () => {
    applySavedCascade(isUpdate ? editInfo : null);
    reset(isUpdate ? buildEditValues(editInfo) : DEFAULT_VALUES);
  };

  const onSuccess = (message) => {
    notifySuccess(
      message ||
        (isUpdate
          ? 'Asset allocation updated successfully'
          : 'Asset allocated successfully')
    );
    navigate(-1);
  };

  const { mutate: addAllocation, isLoading: addInProgress } = usePost(
    API.ASSET_ALLOCATION_ADD,
    onSuccess
  );
  const { mutate: updateAllocation, isLoading: updateInProgress } = usePut(
    API.ASSET_ALLOCATION_UPDATE,
    onSuccess
  );
  const inProgress = addInProgress || updateInProgress;

  useLoadingToast(inProgress, isUpdate ? 'Updating...' : 'Submitting...');

  const onSubmit = (data) => {
    const payload = {
      employeeId: data.employeeId,
      employeeName: data.employeeName,
      employeeCode: data.employeeCode,
      registeredAssetCode: data.registeredAssetCode,
      assetName: data.assetName,
      assetRegistrationDetailID: data.assetRegistrationDetailId || null,
      assetAllocationStart: toIsoOrNull(data.assetAllocationStart),
      assetAllocationEnd: toIsoOrNull(data.assetAllocationEnd),
      location: data.location?.trim(),
      status: Number(data.status)
    };

    if (isUpdate) {
      updateAllocation({ id: allocationId, ...payload });
      return;
    }
    addAllocation(payload);
  };

  const registeredAssetCode = watch('registeredAssetCode');
  const assetName = watch('assetName');
  const allocationStart = watch('assetAllocationStart');
  const assetRegistrationDetailId = watch('assetRegistrationDetailId');
  const allocationLocation = watch('location');

  // The picked unit's own Asset ID (e.g. ABC-000001-0001) - the registration
  // code above it is shared by every unit. Comes from the unit list, or from
  // the saved allocation while its unit is still the one selected.
  const selectedUnit = (unitRes?.data ?? []).find(
    (unit) =>
      String(unit?.assetRegistrationDetailId ?? unit?.id ?? unit?.value) ===
      String(assetRegistrationDetailId)
  );
  const isSavedUnit =
    isUpdate &&
    Boolean(assetRegistrationDetailId) &&
    String(assetRegistrationDetailId) === String(savedDetailId(editInfo));
  const selectedUnitCode =
    selectedUnit?.unitCode || (isSavedUnit ? editInfo?.unitCode : '') || '';

  const selectedGroup = assetGroupOptions.find(
    (group) => String(group?.id) === String(selectedAssetGroupId)
  );
  const selectedRegistration = registrationOptions.find(
    (registration) =>
      String(registration?.id) === String(selectedRegistrationId)
  );
  const barcodeAsset = {
    assetName: selectedUnit?.assetName || assetName,
    assetGroupName:
      selectedGroup?.assetGroupName ?? selectedRegistration?.assetGroupName,
    assetGroupCode: selectedGroup?.assetGroupCode
  };
  const barcodeUnits = selectedUnitCode
    ? [
        {
          unitId: assetRegistrationDetailId,
          unitCode: selectedUnitCode,
          serialOrModelNo: selectedUnit?.serialOrModelNo ?? '',
          // Where the asset is going - the reason to print a tag here.
          location: allocationLocation?.trim() || selectedUnit?.location || ''
        }
      ]
    : [];

  const employeeField = {
    label: 'Employee',
    name: 'employeeId',
    type: 'searchableDropdown',
    options: employeeOptions,
    labelKey: 'displayLabel',
    valueKey: 'employeeId',
    isLoading: employeeLoading,
    isClearable: true,
    placeholder: employeeLoading ? 'Loading...' : 'Search by name or code',
    required: true,
    optionMaxWidth: '100%',
    onChangeHandler: handleEmployeeChange
  };

  const assetFields = [
    {
      label: 'Asset Type',
      name: 'assetType',
      type: 'dropdown',
      options: ASSET_TYPE_OPTIONS,
      dataLabel: 'label',
      dataValue: 'value',
      placeholder: 'Select',
      required: !isUpdate,
      getSelectedValue: handleAssetTypeChange
    },
    {
      label: 'Asset Group',
      name: 'assetGroupId',
      type: 'dropdown',
      options: assetGroupOptions,
      dataLabel: 'assetGroupName',
      dataValue: 'id',
      placeholder: selectedAssetType
        ? assetGroupLoading
          ? 'Loading...'
          : 'Select group'
        : 'Select asset type first',
      required: !isUpdate,
      disabled: !selectedAssetType,
      getSelectedValue: handleAssetGroupChange
    },
    {
      label: 'Asset Registration',
      name: 'assetInfoId',
      type: 'searchableDropdown',
      options: registrationOptions,
      labelKey: 'displayLabel',
      valueKey: 'id',
      isLoading: registrationLoading && Boolean(selectedAssetGroupId),
      isClearable: true,
      readOnly: !selectedAssetGroupId,
      placeholder: !selectedAssetGroupId
        ? 'Select asset group first'
        : registrationLoading
          ? 'Loading...'
          : registrationOptions.length
            ? 'Search asset registration'
            : 'No asset registration in this group',
      required: !isUpdate,
      optionMaxWidth: '100%',
      onChangeHandler: handleAssetInfoChange
    },
    {
      label: 'Asset',
      name: 'assetRegistrationDetailId',
      type: 'searchableDropdown',
      options: unitOptions,
      labelKey: 'label',
      valueKey: 'value',
      isLoading: unitLoading && Boolean(selectedRegistrationId),
      isClearable: true,
      readOnly: !selectedRegistrationId,
      placeholder: !selectedRegistrationId
        ? isUpdate
          ? 'Unchanged'
          : 'Select asset registration first'
        : unitLoading
          ? 'Loading...'
          : unitOptions.length
            ? 'Select Asset'
            : 'No asset unit found',
      required: !isUpdate || Boolean(selectedRegistrationId),
      optionMaxWidth: '100%'
    }
  ];

  const allocationFields = [
    {
      label: 'Allocation Start Date',
      name: 'assetAllocationStart',
      type: 'datePicker',
      required: true
    },
    {
      label: 'Allocation End Date',
      name: 'assetAllocationEnd',
      type: 'datePicker',
      min: allocationStart || null
    },
    {
      label: 'Location',
      name: 'location',
      type: 'text',
      placeholder: 'Enter Location',
      required: true,
      maxLength: 200
    },
    {
      label: 'Status',
      name: 'status',
      type: 'dropdown',
      options: statusOptions,
      dataLabel: 'name',
      dataValue: 'value',
      placeholder: 'Select Status',
      required: true
    }
  ];

  const renderField = (field) => (
    <CommonInputFields
      key={field.name}
      control={control}
      errors={errors}
      floatingLabel
      {...field}
    />
  );

  const title = isUpdate
    ? 'Update Asset Allocation'
    : 'Create Asset Allocation';

  return (
    <>
      <AccPageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={ACTIVE_MENU}
        subMenus={[isUpdate ? UPDATE : CREATE]}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h4 className="card-title">{title}</h4>
              <button
                type="button"
                className="btn btn-primary btn-sm d-inline-flex align-items-center gap-2"
                onClick={() => navigate(-1)}>
                <BsArrowLeft size={18} /> Back to List
              </button>
            </div>

            <div className="card-body">
              {!canAccess ? (
                <UnauthorizedError />
              ) : isUpdate && !allocationId ? (
                <div className="text-center text-muted py-5">
                  No allocation selected. Go back to the list and choose one to
                  update.
                </div>
              ) : isUpdate && allocationLoading ? (
                <div className="d-flex justify-content-center py-5">
                  <Spinner animation="border" />
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    <div className="col-lg-6 mb-3">
                      <SectionCard
                        icon={<BsPersonBadge size={18} />}
                        title="Employee"
                        subtitle="Who is receiving the asset">
                        {renderField(employeeField)}
                        {!errors?.employeeId &&
                          (errors?.employeeName || errors?.employeeCode) && (
                            <small className="text-danger">
                              {errors?.employeeName?.message ||
                                errors?.employeeCode?.message}
                            </small>
                          )}
                      </SectionCard>
                    </div>

                    <div className="col-lg-6 mb-3">
                      <SectionCard
                        icon={<BsBoxSeam size={18} />}
                        title="Asset"
                        subtitle={
                          isUpdate
                            ? 'Change these only to allocate a different asset'
                            : 'Choose the asset by its type, group and name'
                        }>
                        <div className="row">
                          {assetFields.map(({ fullWidth, ...field }) => (
                            <div
                              className={fullWidth ? 'col-12' : 'col-md-6'}
                              key={field.name}>
                              {renderField(field)}
                            </div>
                          ))}
                        </div>
                        <SelectedAssetCard
                          assetName={assetName}
                          assetCode={registeredAssetCode}
                          unitCode={selectedUnitCode}
                          onPrintBarcode={() => setShowBarcode(true)}
                          error={
                            errors?.registeredAssetCode?.message ||
                            errors?.assetName?.message
                          }
                        />
                      </SectionCard>
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-lg-12 mb-3">
                      <SectionCard
                        icon={<MdOutlineEventNote size={18} />}
                        title="Allocation Details"
                        subtitle="Period, location and current status">
                        <div className="row">
                          {allocationFields.map((field) => (
                            <div className="col-md-6 col-xl-3" key={field.name}>
                              {renderField(field)}
                            </div>
                          ))}
                        </div>
                      </SectionCard>
                    </div>
                  </div>

                  <div className="d-flex justify-content-center gap-3 mt-4">
                    <Button
                      type="button"
                      variant="danger"
                      onClick={fnClear}
                      disabled={inProgress}>
                      {isUpdate ? 'Reset' : 'Clear'}
                    </Button>
                    <Button
                      type="submit"
                      variant="success"
                      disabled={inProgress}>
                      {isUpdate ? 'Update' : 'Save'}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      <AssetBarcodeModal
        show={showBarcode}
        onClose={() => setShowBarcode(false)}
        asset={barcodeAsset}
        units={barcodeUnits}
      />
    </>
  );
};

export default AssetAllocationCreateOrModify;
