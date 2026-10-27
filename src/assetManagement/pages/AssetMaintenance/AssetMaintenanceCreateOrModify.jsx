// --- third-party packages ---
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import {
  BsArrowLeft,
  BsBoxSeam,
  BsCalendar3,
  BsCashStack,
  BsFileEarmarkText,
  BsPersonCheck,
  BsTools
} from 'react-icons/bs';
import { MdOutlineInfo } from 'react-icons/md';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import useGroupPartyOptions, {
  GROUP_PARTY
} from '@assetManagement/hooks/useGroupPartyOptions';
import usePost from '@assetManagement/hooks/use-post.hook';
import usePut from '@assetManagement/hooks/use-put.hook';
import useAssetInfoByUnit from '@assetManagement/hooks/useAssetInfoByUnit';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';
import formatAmountInput from '@assetManagement/Utils/formatAmountInput';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { useUserContext } from '@/context/UserProvider';
import { getActiveBranch } from '@/utilities/localStorage';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import useAccountingGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import { notifySuccess } from '@accounting/utils/customToast';
import amountFormatter from '@accounting/utils/other-text';
import useLoadingToast from '@accounting/utils/useLoadingToast';

// --- local ---
import {
  toRegistrationOptions,
  toUnitOptions
} from '../AssetDisposal/AssetDisposal.config';
import AssetDisposalVoucherPreviewModal from '../AssetDisposal/components/AssetDisposalVoucherPreviewModal';
import {
  MAINTENANCE_DROPDOWN_TYPE,
  MAINTENANCE_STATUS,
  WORK_ORDER_STATUS,
  buildMaintenancePayload,
  sumMaintenanceCost,
  normalizeMaintenanceVoucher,
  parseDateOnly,
  toAmount,
  toEmployeeOptions,
  toAllocationOptions,
  toUpdatePayload
} from './AssetMaintenance.config';
import assetMaintenanceSchema from './assetMaintenanceSchema';
import useMaintenanceEnumOptions from './useMaintenanceEnumOptions';

const buildDefaultValues = () => ({
  assetGroupId: '',
  assetInfoId: '',
  assetRegistrationDetailId: '',
  assetID: '',
  assetName: '',
  assetCode: '',
  assetAllocationID: '',
  assetLocation: '',
  maintenanceType: '',
  workOrderStatus: WORK_ORDER_STATUS.IN_PROGRESS,
  warrantyStatus: '',
  status: MAINTENANCE_STATUS.ALLOCATED,
  issueReported: '',
  maintenanceReason: '',
  downTime: '',
  technicianName: '',
  serviceVendor: '',
  estimatedCost: '',
  actualCost: '',
  sparePartsCost: '',
  totalMaintenanceCost: '',
  scheduledDate: '',
  maintenanceDate: new Date(),
  nextScheduleDate: '',
  requestedBy: '',
  approvedBy: ''
});

const hasValue = (value) => value === 0 || Boolean(value);

const registrationCode = (option) =>
  option?.assetCode ?? option?.assetRegistrationCode ?? option?.code ?? '';

const savedAllocationId = (info) => info?.assetAllocationID ?? '';

// Saved amounts arrive as "1000.00000"; the inputs hold plain strings.
const savedAmount = (value) => (hasValue(value) ? String(toAmount(value)) : '');

const buildEditValues = (info = {}) => ({
  ...buildDefaultValues(),
  // Group then asset, the same order a user picks them in; each dropdown
  // shows its label once the previous one's options have loaded.
  assetGroupId: info?.assetGroupId ?? '',
  assetInfoId: info?.assetID ?? '',
  assetRegistrationDetailId: info?.assetRegistrationDetailId ?? '',
  assetID: info?.assetID ?? '',
  assetName: info?.assetName ?? '',
  assetCode: info?.assetCode ?? '',
  assetAllocationID: savedAllocationId(info),
  assetLocation: info?.assetLocation ?? '',
  maintenanceType: info?.maintenanceType ?? '',
  workOrderStatus: info?.workOrderStatus ?? '',
  warrantyStatus: hasValue(info?.warrantyStatus) ? info.warrantyStatus : '',
  status: info?.status ?? '',
  issueReported: info?.issueReported ?? '',
  maintenanceReason: info?.maintenanceReason ?? '',
  downTime: info?.downTime ?? '',
  technicianName: info?.technicianName ?? '',
  serviceVendor: info?.serviceVendor ?? '',
  estimatedCost: savedAmount(info?.estimatedCost),
  actualCost: savedAmount(info?.actualCost),
  sparePartsCost: savedAmount(info?.sparePartsCost),
  totalMaintenanceCost: savedAmount(info?.totalMaintenanceCost),
  scheduledDate: parseDateOnly(info?.scheduledDate),
  maintenanceDate: parseDateOnly(info?.maintenanceDate),
  nextScheduleDate: parseDateOnly(info?.nextScheduleDate),
  requestedBy: info?.requestedBy ?? '',
  approvedBy: info?.approvedBy ?? ''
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

const SummaryItem = ({ label, value }) => (
  <div>
    <div className="text-muted small">{label}</div>
    <div className="fw-semibold">{hasValue(value) ? value : '-'}</div>
  </div>
);

const SelectedAssetCard = ({
  assetName,
  assetCode,
  unitCode,
  location,
  allocatedSince,
  allocationStatus,
  isAssetInfoLoading,
  allocationLabel,
  isUnallocated,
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
              <small className="text-muted d-block">Unit: {unitCode}</small>
            )}
            {location && (
              <small className="text-muted d-block">Location: {location}</small>
            )}
            {isAssetInfoLoading && (
              <small className="text-muted d-block">
                Loading asset details...
              </small>
            )}
            {allocationLabel && (
              <small className="text-muted d-block">
                Allocated to: {allocationLabel}
              </small>
            )}
            {allocatedSince && (
              <small className="text-muted d-block">
                Allocated since: {allocatedSince}
              </small>
            )}
            {allocationStatus && (
              <span className="badge badge-sm badge-success light mt-1">
                {allocationStatus}
              </span>
            )}
            {isUnallocated && (
              <small className="text-muted d-block">Unallocated asset</small>
            )}
          </div>
        </>
      ) : (
        <span className="text-muted">
          Select an Asset Group, Asset Registration and Asset to pick the asset
          under maintenance
        </span>
      )}
    </div>
    {error && <small className="text-danger">{error}</small>}
  </div>
);

const AssetMaintenanceCreateOrModify = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { userData } = useUserContext();

  const MODE = location.state?.mode === 'update' ? 'update' : 'create';
  const isUpdate = MODE === 'update';
  const rowInfo = location.state?.data ?? {};
  const maintenanceId = rowInfo?.id;

  const { hasAddPermission, hasUpdatePermission } = useAccessPermission();
  const canAccess = isUpdate ? hasUpdatePermission : hasAddPermission;

  const { MOTHER_MENU, ACTIVE_MENU, CREATE, UPDATE } =
    BREADCRUMB_TEXT.assetMaintenance;

  const [previewVoucher, setPreviewVoucher] = useState(null);
  const [pendingPayload, setPendingPayload] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  const maintenanceTypeOptions = useMaintenanceEnumOptions(
    MAINTENANCE_DROPDOWN_TYPE.MAINTENANCE_TYPE,
    canAccess
  );
  const workOrderStatusOptions = useMaintenanceEnumOptions(
    MAINTENANCE_DROPDOWN_TYPE.WORK_ORDER_STATUS,
    canAccess
  );
  const warrantyStatusOptions = useMaintenanceEnumOptions(
    MAINTENANCE_DROPDOWN_TYPE.WARRANTY_STATUS,
    canAccess
  );
  const statusOptions = useMaintenanceEnumOptions(
    MAINTENANCE_DROPDOWN_TYPE.STATUS,
    canAccess
  );

  // Held outside the form so the allocation list is derived from plain state.
  // Seeded from the record on update, which fires the group -> asset ->
  // allocation lookups in sequence without any effect.
  const initialGroupId = isUpdate ? (rowInfo?.assetGroupId ?? '') : '';
  const initialAssetId = isUpdate ? (rowInfo?.assetID ?? '') : '';
  const initialUnitId = isUpdate
    ? (rowInfo?.assetRegistrationDetailId ?? '')
    : '';
  const [assetGroupId, setAssetGroupId] = useState(initialGroupId);
  const [selectedAssetId, setSelectedAssetId] = useState(initialAssetId);
  const [selectedUnitId, setSelectedUnitId] = useState(initialUnitId);
  const pickedUnitRef = useRef('');

  const { data: assetGroupRes, isLoading: assetGroupLoading } = useGET(
    API.ASSET_GROUP_DROPDOWN,
    null,
    canAccess
  );
  const assetGroupOptions = assetGroupRes?.data ?? [];

  const { assetInfo: selectedAsset, isLoading: assetInfoLoading } =
    useAssetInfoByUnit(selectedUnitId, canAccess);

  const { data: registrationRes, isLoading: registrationLoading } = useGET(
    API.DISPOSABLE_ASSET_REGISTRATION_DROPDOWN,
    { assetGroupId },
    Boolean(assetGroupId) && canAccess
  );
  const registrationOptions = useMemo(
    () => toRegistrationOptions(registrationRes?.data),
    [registrationRes]
  );

  const { data: unitRes, isLoading: unitLoading } = useGET(
    API.ASSET_MAINTENANCE_UNIT_DROPDOWN,
    { assetRegistrationId: selectedAssetId },
    Boolean(selectedAssetId) && canAccess
  );
  const unitOptions = useMemo(() => toUnitOptions(unitRes?.data), [unitRes]);
  const selectedUnitCode =
    unitOptions.find((unit) => String(unit?.value) === String(selectedUnitId))
      ?.label ?? '';

  const currentAllocationOptions = useMemo(
    () => toAllocationOptions(selectedAsset?.allocations),
    [selectedAsset]
  );

  // Update only: the record's saved allocation may no longer be one of the
  // asset's current allocations (re-allocated since), so GetByAssetRegistrationDetail has
  // nothing to label it with. GetAll already carries that allocation's
  // employee on the row, so the option is built from the row - no extra
  // request. Dropped once the user picks a different asset: the suggestion
  // follows the new asset instead.
  const savedAllocation = isUpdate ? savedAllocationId(rowInfo) : '';
  const isSavedAllocationMissing =
    Boolean(savedAllocation) &&
    String(selectedUnitId) === String(initialUnitId) &&
    Boolean(selectedAsset) &&
    !currentAllocationOptions.some(
      (allocation) =>
        String(allocation?.allocationId) === String(savedAllocation)
    );
  const allocationOptions = useMemo(() => {
    if (!isSavedAllocationMissing) return currentAllocationOptions;
    const [saved] = toAllocationOptions([
      {
        allocationId: savedAllocation,
        employeeId: rowInfo?.employeeId,
        employeeName: rowInfo?.employeeName,
        employeeCode: rowInfo?.employeeCode
      }
    ]);
    // A record saved before GetAll carried the employee still needs a label.
    const label = rowInfo?.employeeName
      ? saved.displayLabel
      : 'Previously allocated employee';
    return [...currentAllocationOptions, { ...saved, displayLabel: label }];
  }, [currentAllocationOptions, isSavedAllocationMissing, savedAllocation]);
  // Unallocated assets can go to maintenance too — allocation is optional.
  const isUnallocatedAsset =
    Boolean(selectedAsset) && allocationOptions.length === 0;

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(assetMaintenanceSchema),
    defaultValues: isUpdate ? buildEditValues(rowInfo) : buildDefaultValues(),
    context: { isUpdate }
  });

  const assetName = watch('assetName');
  const assetCode = watch('assetCode');
  const actualCost = watch('actualCost');
  const sparePartsCost = watch('sparePartsCost');

  // Total is never typed: it follows actual + spare parts on create. On update
  // every cost is locked, so the saved total is kept exactly as recorded.
  useEffect(() => {
    if (isUpdate) return;
    const total = sumMaintenanceCost(actualCost, sparePartsCost);
    const hasCostInput =
      String(actualCost ?? '').trim() !== '' ||
      String(sparePartsCost ?? '').trim() !== '';
    setValue('totalMaintenanceCost', hasCostInput ? String(total) : '', {
      shouldValidate: Boolean(errors?.totalMaintenanceCost)
    });
  }, [actualCost, sparePartsCost, isUpdate]);
  const assetAllocationID = watch('assetAllocationID');
  const selectedAllocationLabel = allocationOptions.find(
    (allocation) =>
      String(allocation?.allocationId) === String(assetAllocationID)
  )?.displayLabel;

  const {
    reconGlId: supplierReconGlId,
    options: supplierOptions,
    isLoading: supplierLoading,
    placeholder: supplierPlaceholder
  } = useGroupPartyOptions(GROUP_PARTY.SUPPLIER, assetGroupId, {
    groupEnabled: canAccess
  });

  const { data: employeeRes, isLoading: employeeLoading } = useAccountingGET(
    ACCOUNTING_API.EMPLOYEE_DD,
    null,
    canAccess
  );
  const employeeOptions = useMemo(
    () => toEmployeeOptions(employeeRes?.data),
    [employeeRes]
  );

  // The picked asset is the single source of assetID.
  const applyAsset = ({ assetID, assetName, assetCode, assetAllocationID }) => {
    setValue('assetID', assetID ?? '', { shouldValidate: Boolean(assetID) });
    setValue('assetName', assetName ?? '');
    setValue('assetCode', assetCode ?? '');
    setValue('assetAllocationID', assetAllocationID ?? '');
    setValue('assetRegistrationDetailId', '');
  };

  const applyAllocation = (allocation) => {
    setValue('assetAllocationID', allocation?.allocationId ?? '');
    if (allocation?.location) setValue('assetLocation', allocation.location);
  };

  // A different group means a different asset: clear everything below it.
  const handleAssetGroupChange = (option) => {
    setAssetGroupId(option?.id ?? '');
    setSelectedAssetId('');
    setSelectedUnitId('');
    pickedUnitRef.current = '';
    setValue('assetInfoId', '');
    setValue('serviceVendor', '');
    applyAsset({});
  };

  const handleAssetInfoChange = (option) => {
    setSelectedAssetId(option?.id ?? '');
    setSelectedUnitId('');
    pickedUnitRef.current = '';
    if (!option?.id) {
      applyAsset({});
      return;
    }
    applyAsset({
      assetID: option.id,
      assetName: option?.assetName,
      assetCode: registrationCode(option)
    });
  };

  const handleUnitChange = (option) => {
    const unitId = option?.value ?? '';
    setSelectedUnitId(unitId);
    pickedUnitRef.current = unitId;
    setValue('assetAllocationID', '');
  };

  useEffect(() => {
    if (!selectedAsset || !selectedUnitId) return;
    if (pickedUnitRef.current !== selectedUnitId) return;
    pickedUnitRef.current = '';
    if (selectedAsset.assetId) {
      setValue('assetID', selectedAsset.assetId, { shouldValidate: true });
    }
    if (selectedAsset.assetName) setValue('assetName', selectedAsset.assetName);
    if (selectedAsset.assetCode) setValue('assetCode', selectedAsset.assetCode);
    if (selectedAsset.location)
      setValue('assetLocation', selectedAsset.location);
    const [suggestedAllocation] = toAllocationOptions(
      selectedAsset.allocations
    );
    if (suggestedAllocation) applyAllocation(suggestedAllocation);
  }, [selectedAsset, selectedUnitId]);

  const fnClear = () => {
    setAssetGroupId(initialGroupId);
    setSelectedAssetId(initialAssetId);
    setSelectedUnitId(initialUnitId);
    pickedUnitRef.current = '';
    reset(isUpdate ? buildEditValues(rowInfo) : buildDefaultValues());
    setPreviewVoucher(null);
    setPendingPayload(null);
  };

  const onPrepareSuccess = (_message, data) => {
    setPreviewVoucher(normalizeMaintenanceVoucher(data)[0] ?? null);
    setShowPreview(true);
  };

  const { mutate: prepareTransaction, isLoading: prepareInProgress } = usePost(
    API.ASSET_MAINTENANCE_PREPARE_TRANSACTION,
    onPrepareSuccess
  );

  const onSaveSuccess = (message) => {
    notifySuccess(
      message ||
        (isUpdate
          ? 'Asset maintenance updated successfully'
          : 'Asset maintenance created successfully')
    );
    setShowPreview(false);
    navigate(-1);
  };

  const { mutate: confirmMaintenance, isLoading: confirmInProgress } = usePost(
    API.ASSET_MAINTENANCE_CONFIRM,
    onSaveSuccess
  );
  const { mutate: updateMaintenance, isLoading: updateInProgress } = usePut(
    API.ASSET_MAINTENANCE_UPDATE,
    onSaveSuccess
  );
  const saveInProgress = confirmInProgress || updateInProgress;

  useLoadingToast(prepareInProgress, 'Preparing voucher...');
  useLoadingToast(saveInProgress, isUpdate ? 'Updating...' : 'Submitting...');

  const onPrepare = (data) => {
    const payload = buildMaintenancePayload(data);
    if (isUpdate) {
      updateMaintenance({ id: maintenanceId, ...toUpdatePayload(payload) });
      return;
    }
    setPendingPayload(payload);
    prepareTransaction(payload);
  };

  const handleConfirm = () => {
    if (pendingPayload) confirmMaintenance(pendingPayload);
  };

  const assetFields = [
    {
      label: 'Asset Group',
      name: 'assetGroupId',
      type: 'dropdown',
      options: assetGroupOptions,
      dataLabel: 'assetGroupName',
      dataValue: 'id',
      placeholder: assetGroupLoading ? 'Loading...' : 'Select Asset Group',
      getSelectedValue: handleAssetGroupChange
    },
    {
      label: 'Asset Registration',
      name: 'assetInfoId',
      type: 'searchableDropdown',
      options: registrationOptions,
      labelKey: 'displayLabel',
      valueKey: 'id',
      isLoading: registrationLoading && Boolean(assetGroupId),
      isClearable: true,
      readOnly: !assetGroupId,
      placeholder: !assetGroupId
        ? 'Select asset group first'
        : registrationLoading
          ? 'Loading...'
          : registrationOptions.length
            ? 'Search asset registration'
            : 'No asset registration in this group',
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
      isLoading: unitLoading && Boolean(selectedAssetId),
      isClearable: true,
      readOnly: !selectedAssetId,
      placeholder: !selectedAssetId
        ? 'Select asset registration first'
        : unitLoading
          ? 'Loading...'
          : unitOptions.length
            ? 'Select Asset'
            : 'No asset unit found',
      required: true,
      optionMaxWidth: '100%',
      onChangeHandler: handleUnitChange
    },
    {
      label: 'Allocated To',
      name: 'assetAllocationID',
      type: 'searchableDropdown',
      options: allocationOptions,
      labelKey: 'displayLabel',
      valueKey: 'allocationId',
      // Suggested from the asset, never edited here (see handleUnitChange).
      readOnly: true,
      placeholder: !selectedUnitId
        ? 'Select asset first'
        : assetInfoLoading
          ? 'Loading...'
          : 'Unallocated',
      optionMaxWidth: '100%'
    },
    {
      label: 'Asset Location',
      name: 'assetLocation',
      type: 'text',
      placeholder: 'Enter Location',
      maxLength: 200
    }
  ];

  const maintenanceFields = [
    {
      label: 'Maintenance Type',
      name: 'maintenanceType',
      type: 'dropdown',
      options: maintenanceTypeOptions,
      dataLabel: 'name',
      dataValue: 'value',
      placeholder: 'Select Maintenance Type',
      required: true
    },
    {
      label: 'Work Order Status',
      name: 'workOrderStatus',
      type: 'dropdown',
      options: workOrderStatusOptions,
      dataLabel: 'name',
      dataValue: 'value',
      placeholder: 'Select Work Order Status',
      required: true
    },
    {
      label: 'Warranty Status',
      name: 'warrantyStatus',
      type: 'dropdown',
      options: warrantyStatusOptions,
      dataLabel: 'name',
      dataValue: 'value',
      placeholder: 'Select Warranty Status',
      required: true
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
    },
    !isUpdate && {
      label: 'Supplier',
      name: 'serviceVendor',
      type: 'searchableDropdown',
      options: supplierOptions,
      labelKey: 'displayLabel',
      valueKey: 'id',
      isLoading: supplierLoading,
      isClearable: true,
      readOnly: !supplierReconGlId,
      placeholder: supplierPlaceholder,
      required: true,
      optionMaxWidth: '100%'
    },
    {
      label: 'Technician Name',
      name: 'technicianName',
      type: 'text',
      placeholder: 'Enter Technician Name',
      required: true,
      maxLength: 200
    },
    {
      label: 'Down Time',
      name: 'downTime',
      type: 'text',
      placeholder: 'e.g. 1 hour',
      required: true,
      maxLength: 100
    }
  ].filter(Boolean);

  const amountField = (label, name, extra = {}) => ({
    label,
    name,
    type: 'text',
    placeholder: '0.00',
    style: { textAlign: 'right' },
    onChangeCustom: formatAmountInput,
    disabled: isUpdate,
    ...extra
  });

  const costFields = [
    amountField('Estimated Cost', 'estimatedCost', { required: !isUpdate }),
    amountField('Actual Cost', 'actualCost', { required: !isUpdate }),
    amountField('Spare Parts Cost', 'sparePartsCost'),
    amountField('Total Maintenance Cost', 'totalMaintenanceCost', {
      disabled: true,
      required: !isUpdate,
      onChangeCustom: undefined
    })
  ];

  const descriptionFields = [
    {
      label: 'Issue Reported',
      name: 'issueReported',
      type: 'textarea',
      placeholder: 'Describe the reported issue',
      required: true,
      maxLength: 1000
    },
    {
      label: 'Maintenance Reason',
      name: 'maintenanceReason',
      type: 'textarea',
      placeholder: 'Why is the maintenance needed',
      required: true,
      maxLength: 1000
    }
  ];

  const scheduleFields = [
    {
      label: 'Scheduled Date',
      name: 'scheduledDate',
      type: 'datePicker'
    },
    {
      label: 'Maintenance Date',
      name: 'maintenanceDate',
      type: 'datePicker',
      required: true
    },
    {
      label: 'Next Schedule Date',
      name: 'nextScheduleDate',
      type: 'datePicker',
      min: watch('maintenanceDate') || null
    }
  ];

  const approvalFields = [
    {
      label: 'Requested By',
      name: 'requestedBy',
      type: 'searchableDropdown',
      options: employeeOptions,
      labelKey: 'displayLabel',
      valueKey: 'employeeId',
      isLoading: employeeLoading,
      isClearable: true,
      placeholder: employeeLoading ? 'Loading...' : 'Search by name or code',
      required: true,
      optionMaxWidth: '100%'
    },
    {
      label: 'Approved By',
      name: 'approvedBy',
      type: 'searchableDropdown',
      options: employeeOptions,
      labelKey: 'displayLabel',
      valueKey: 'employeeId',
      isLoading: employeeLoading,
      isClearable: true,
      placeholder: employeeLoading ? 'Loading...' : 'Search by name or code',
      optionMaxWidth: '100%'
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

  const inProgress = prepareInProgress || saveInProgress;
  const title = isUpdate
    ? 'Update Asset Maintenance'
    : 'Create Asset Maintenance';

  const renderBody = () => {
    if (!canAccess) return <UnauthorizedError />;
    if (isUpdate && !maintenanceId) {
      return (
        <div className="text-center text-muted py-5">
          No maintenance record selected. Go back to the list and choose one to
          update.
        </div>
      );
    }

    if (isUpdate) {
      const nextScheduleField = scheduleFields.find(
        (field) => field.name === 'nextScheduleDate'
      );
      return (
        <form onSubmit={handleSubmit(onPrepare)}>
          <div
            className="rounded border p-3 mb-3 d-flex flex-wrap justify-content-between align-items-center gap-3"
            style={{ background: 'var(--table-row-muted-bg)' }}>
            <div className="d-flex align-items-center gap-3">
              <BsBoxSeam size={28} style={{ color: 'var(--primary)' }} />
              <div>
                <h5 className="mb-0">{assetName || '-'}</h5>
                <small className="text-muted">
                  {[assetCode, selectedUnitCode].filter(Boolean).join(' · ') ||
                    '-'}
                </small>
              </div>
            </div>
            <div className="d-flex flex-wrap gap-4">
              <SummaryItem label="Location" value={watch('assetLocation')} />
              <SummaryItem
                label="Allocated To"
                value={selectedAllocationLabel || rowInfo?.employeeName}
              />
              <SummaryItem
                label="Maintenance Date"
                value={
                  rowInfo?.maintenanceDate
                    ? dateFormatter(rowInfo.maintenanceDate)
                    : ''
                }
              />
              <SummaryItem
                label="Total Cost"
                value={amountFormatter(toAmount(rowInfo?.totalMaintenanceCost))}
              />
            </div>
          </div>

          <SectionCard
            icon={<BsTools size={18} />}
            title="Maintenance Details"
            subtitle="Only these details can be changed">
            <div className="row">
              {[...maintenanceFields, nextScheduleField].map((field) => (
                <div className="col-md-6 col-xl-4" key={field.name}>
                  {renderField(field)}
                </div>
              ))}
              {descriptionFields.map((field) => (
                <div className="col-md-6" key={field.name}>
                  {renderField(field)}
                </div>
              ))}
            </div>
          </SectionCard>

          <div className="d-flex justify-content-center gap-3 mt-4">
            <Button
              type="button"
              variant="danger"
              onClick={fnClear}
              disabled={inProgress}>
              Reset
            </Button>
            <Button type="submit" variant="success" disabled={inProgress}>
              Update
            </Button>
          </div>
        </form>
      );
    }

    return (
      <form onSubmit={handleSubmit(onPrepare)}>
        <div className="row">
          <div className="col-lg-5 mb-3">
            <SectionCard
              icon={<BsBoxSeam size={18} />}
              title="Asset"
              subtitle="Choose the asset under maintenance">
              {assetFields.map((field) => (
                <React.Fragment key={field.name}>
                  {renderField(field)}
                  {field.name === 'assetAllocationID' && isUnallocatedAsset && (
                    <div
                      className="d-flex align-items-center gap-2 rounded border p-2 mb-3 small"
                      style={{ background: 'var(--table-row-muted-bg)' }}>
                      <MdOutlineInfo className="flex-shrink-0" size={16} />
                      This asset is not allocated to any employee. The
                      maintenance will be recorded without an allocation.
                    </div>
                  )}
                </React.Fragment>
              ))}
              <SelectedAssetCard
                assetName={assetName}
                assetCode={assetCode}
                unitCode={selectedUnitCode}
                location={selectedAsset?.location}
                allocatedSince={
                  selectedAsset?.assetAllocationStart
                    ? dateFormatter(selectedAsset.assetAllocationStart)
                    : ''
                }
                allocationStatus={selectedAsset?.statusName}
                isAssetInfoLoading={assetInfoLoading}
                allocationLabel={selectedAllocationLabel}
                isUnallocated={isUnallocatedAsset}
                error={errors?.assetID?.message}
              />
            </SectionCard>
          </div>

          <div className="col-lg-7 mb-3">
            <SectionCard
              icon={<BsTools size={18} />}
              title="Maintenance Details"
              subtitle="Type, status, vendor and cost">
              <div className="row">
                {maintenanceFields.map((field) => (
                  <div className="col-md-6" key={field.name}>
                    {renderField(field)}
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>
        </div>

        <div className="row">
          <div className="col-lg-12 mb-3">
            <SectionCard
              icon={<BsCashStack size={18} />}
              title="Cost"
              subtitle="Total Maintenance Cost = Actual Cost + Spare Parts Cost">
              <div className="row">
                {costFields.map((field) => (
                  <div className="col-md-6 col-xl-3" key={field.name}>
                    {renderField(field)}
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>
        </div>

        <div className="row">
          <div className="col-lg-12 mb-3">
            <SectionCard
              icon={<BsFileEarmarkText size={18} />}
              title="Issue & Reason"
              subtitle="What was reported and why the maintenance is done">
              <div className="row">
                {descriptionFields.map((field) => (
                  <div className="col-md-6" key={field.name}>
                    {renderField(field)}
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>
        </div>

        <div className="row">
          <div className="col-lg-7 mb-3">
            <SectionCard
              icon={<BsCalendar3 size={18} />}
              title="Schedule"
              subtitle="When it was planned, done and is next due">
              <div className="row">
                {scheduleFields.map((field) => (
                  <div className="col-md-4" key={field.name}>
                    {renderField(field)}
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>

          <div className="col-lg-5 mb-3">
            <SectionCard
              icon={<BsPersonCheck size={18} />}
              title="Approval"
              subtitle="Who requested and approved it">
              <div className="row">
                {approvalFields.map((field) => (
                  <div className="col-md-6" key={field.name}>
                    {renderField(field)}
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>
        </div>

        <div
          className="d-flex align-items-start gap-2 rounded border p-2 small"
          style={{ background: 'var(--table-row-muted-bg)' }}>
          <BsFileEarmarkText className="mt-1 flex-shrink-0" />
          <span>
            Submitting shows the <strong>Journal Voucher</strong> this
            maintenance will generate. Nothing is saved until you confirm it.
          </span>
        </div>

        <div className="d-flex justify-content-center gap-3 mt-4">
          <Button
            type="button"
            variant="danger"
            onClick={fnClear}
            disabled={inProgress}>
            Clear
          </Button>
          <Button type="submit" variant="success" disabled={inProgress}>
            Submit
          </Button>
        </div>
      </form>
    );
  };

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

            <div className="card-body">{renderBody()}</div>
          </div>
        </div>
      </div>

      <AssetDisposalVoucherPreviewModal
        show={showPreview}
        onClose={() => setShowPreview(false)}
        voucher={previewVoucher}
        currencyCode={getActiveBranch()?.currencyCode ?? ''}
        userName={userData?.userName ?? ''}
        onConfirm={handleConfirm}
        inProgress={saveInProgress}
        canSubmit={canAccess}
        title="Maintenance Voucher Preview"
        pdfFileName="Asset Maintenance Voucher"
        emptyMessage="No voucher was generated for this maintenance."
        confirmLabel="Confirm"
      />
    </>
  );
};

export default AssetMaintenanceCreateOrModify;
