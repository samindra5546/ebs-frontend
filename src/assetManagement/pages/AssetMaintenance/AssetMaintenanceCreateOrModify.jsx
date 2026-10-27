// --- third-party packages ---
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { useFieldArray, useForm } from 'react-hook-form';
import { BsArrowLeft, BsCheckLg, BsFileEarmarkText } from 'react-icons/bs';
import { useLocation, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import useGroupPartyOptions, {
  GROUP_PARTY
} from '@assetManagement/hooks/useGroupPartyOptions';
import usePost from '@assetManagement/hooks/use-post.hook';
import usePut from '@assetManagement/hooks/use-put.hook';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { useUserContext } from '@/context/UserProvider';
import { getActiveBranch } from '@/utilities/localStorage';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import useAccountingGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { notifySuccess } from '@accounting/utils/customToast';
import useLoadingToast from '@accounting/utils/useLoadingToast';

// --- local ---
import { toRegistrationOptions } from '../AssetDisposal/AssetDisposal.config';
import AssetDisposalVoucherPreviewModal from '../AssetDisposal/components/AssetDisposalVoucherPreviewModal';
import ReadOnlyField from '../AssetRegistration/components/ReadOnlyField';
import {
  MAINTENANCE_DROPDOWN_TYPE,
  MAINTENANCE_LIST_PATH,
  assetRegistrationCodeOf,
  buildAddPayload,
  buildDefaultValues,
  buildEditValues,
  buildUpdatePayload,
  isCompletedWorkOrder,
  isWorkOrderEditable,
  nameWithCode,
  normalizeMaintenanceVoucher,
  toEmployeeOptions,
  toMaintenanceUnitOptions
} from './AssetMaintenance.config';
import assetMaintenanceSchema from './assetMaintenanceSchema';
import MaintenanceUnitLines from './components/MaintenanceUnitLines';
import useMaintenanceEnumOptions from './useMaintenanceEnumOptions';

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

const GroupLabel = ({ children }) => (
  <div
    className="text-muted fw-semibold small text-uppercase mb-3"
    style={{ letterSpacing: '0.06em' }}>
    {children}
  </div>
);

const AssetMaintenanceCreateOrModify = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { userData } = useUserContext();

  const isUpdate = location.state?.mode === 'update';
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

  const { data: savedRes, isLoading: savedLoading } = useGET(
    `${API.ASSET_MAINTENANCE_GET}/${maintenanceId}`,
    null,
    isUpdate && Boolean(maintenanceId) && canAccess
  );
  const savedInfo = useMemo(
    () => ({ ...rowInfo, ...(savedRes?.data ?? {}) }),
    [rowInfo, savedRes]
  );

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    trigger,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(assetMaintenanceSchema),
    context: { isUpdate, workOrderStatusOptions },
    defaultValues: isUpdate ? buildEditValues(rowInfo) : buildDefaultValues()
  });

  const isClosedWorkOrder =
    isUpdate &&
    Boolean(savedRes?.data) &&
    !isWorkOrderEditable(workOrderStatusOptions, savedRes.data);
  const closedAlertShownRef = useRef(false);

  useEffect(() => {
    if (isUpdate && savedRes?.data) reset(buildEditValues(savedInfo));
  }, [isUpdate, savedRes]);

  useEffect(() => {
    if (!isClosedWorkOrder || closedAlertShownRef.current) return;
    closedAlertShownRef.current = true;
    Swal.fire({
      title: 'Work Order Closed',
      text: 'This work order is already completed or cancelled, so it can no longer be updated.',
      icon: 'warning',
      confirmButtonText: 'Back to List',
      allowOutsideClick: false,
      allowEscapeKey: false,
      showCancelButton: false,
      showCloseButton: false
    }).then(() => navigate(MAINTENANCE_LIST_PATH, { replace: true }));
  }, [isClosedWorkOrder]);

  const assetGroupId = watch('assetGroupId');
  const assetRegistrationId = watch('assetRegistrationId');
  const workOrderStatus = watch('workOrderStatus');
  const units = watch('units') ?? [];

  const unitFieldArray = useFieldArray({ control, name: 'units' });
  const isAssetStepDone = unitFieldArray.fields.length > 0;
  const needsVoucherPreview =
    isUpdate && isCompletedWorkOrder(workOrderStatusOptions, workOrderStatus);

  useEffect(() => {
    if (errors.completionDate) trigger('completionDate');
    if (Array.isArray(errors.units)) {
      trigger(
        units.flatMap((_, index) => [
          `units.${index}.actualCost`,
          `units.${index}.sparePartsCost`
        ])
      );
    }
  }, [workOrderStatus]);

  useEffect(() => {
    if (!isUpdate || !workOrderStatusOptions.length || needsVoucherPreview)
      return;
    units.forEach((unit, index) => {
      if (unit?.actualCost !== '') setValue(`units.${index}.actualCost`, '');
      if (unit?.sparePartsCost !== '')
        setValue(`units.${index}.sparePartsCost`, '');
    });
  }, [needsVoucherPreview, workOrderStatusOptions, units.length]);

  const { data: assetGroupRes } = useGET(
    API.ASSET_GROUP_DROPDOWN,
    null,
    canAccess && !isUpdate
  );
  const assetGroupOptions = assetGroupRes?.data ?? [];

  const { data: registrationRes, isLoading: registrationLoading } = useGET(
    API.DISPOSABLE_ASSET_REGISTRATION_DROPDOWN,
    { assetGroupId },
    Boolean(assetGroupId) && canAccess && !isUpdate
  );
  const registrationOptions = useMemo(
    () => toRegistrationOptions(registrationRes?.data),
    [registrationRes]
  );
  const selectedRegistration = registrationOptions.find(
    (option) => String(option?.id) === String(assetRegistrationId)
  );
  const assetName = isUpdate
    ? (savedInfo?.assetName ?? '')
    : (selectedRegistration?.assetName ??
      selectedRegistration?.displayLabel ??
      '');

  const { data: unitRes, isLoading: unitLoading } = useGET(
    API.ASSET_MAINTENANCE_UNIT_DROPDOWN,
    { assetRegistrationId },
    Boolean(assetRegistrationId) && canAccess && !isUpdate
  );
  const unitOptions = useMemo(
    () => toMaintenanceUnitOptions(unitRes?.data ?? []),
    [unitRes]
  );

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

  const handleAssetGroupChange = () => {
    setValue('supplierId', '');
    setValue('assetRegistrationId', '');
    unitFieldArray.replace([]);
  };

  const handleRegistrationChange = () => {
    unitFieldArray.replace([]);
  };

  const fnClear = () => {
    reset(isUpdate ? buildEditValues(savedInfo) : buildDefaultValues());
    setPreviewVoucher(null);
    setPendingPayload(null);
  };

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

  const { mutate: addMaintenance, isLoading: addInProgress } = usePost(
    API.ASSET_MAINTENANCE_ADD,
    onSaveSuccess
  );
  const { mutate: updateMaintenance, isLoading: updateInProgress } = usePut(
    API.ASSET_MAINTENANCE_UPDATE,
    onSaveSuccess
  );

  const onPreviewSuccess = (_message, data) => {
    setPreviewVoucher(normalizeMaintenanceVoucher(data)[0] ?? null);
    setShowPreview(true);
  };

  const { mutate: previewMaintenanceVoucher, isLoading: previewInProgress } =
    usePost(API.ASSET_MAINTENANCE_PREVIEW_VOUCHER, onPreviewSuccess);

  const saveInProgress = addInProgress || updateInProgress;

  useLoadingToast(previewInProgress, 'Preparing voucher...');
  useLoadingToast(saveInProgress, isUpdate ? 'Updating...' : 'Submitting...');

  const onSubmit = (data) => {
    if (isClosedWorkOrder) return;
    if (!isUpdate) {
      addMaintenance(buildAddPayload(data));
      return;
    }
    const payload = buildUpdatePayload(
      data,
      maintenanceId,
      needsVoucherPreview
    );
    if (needsVoucherPreview) {
      setPendingPayload(payload);
      previewMaintenanceVoucher(payload);
      return;
    }
    updateMaintenance(payload);
  };

  const handleConfirm = () => {
    if (pendingPayload && !isClosedWorkOrder) {
      updateMaintenance(pendingPayload);
    }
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

  const workOrderFields = [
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
    }
  ];

  const descriptionFields = [
    {
      label: 'Issue Reported',
      name: 'issueReported',
      type: 'textarea',
      placeholder: 'e.g. Battery not charging, overheating',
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

  const maintenanceDate = watch('maintenanceDate') || null;

  const scheduleFields = [
    { label: 'Scheduled Date', name: 'scheduledDate', type: 'datePicker' },
    {
      label: 'Maintenance Date',
      name: 'maintenanceDate',
      type: 'datePicker',
      required: true
    },
    isUpdate && {
      label: 'Completion Date',
      name: 'completionDate',
      type: 'datePicker',
      required: needsVoucherPreview,
      min: maintenanceDate
    },
    {
      label: 'Next Schedule Date',
      name: 'nextScheduleDate',
      type: 'datePicker',
      min: maintenanceDate
    },
    {
      label: 'Down Time',
      name: 'downTime',
      type: 'text',
      placeholder: 'e.g. 5 Hours',
      maxLength: 100
    }
  ].filter(Boolean);

  const serviceFields = [
    {
      label: 'Supplier',
      name: 'supplierId',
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
      maxLength: 200
    },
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

  const renderGrid = (fields, colClass) =>
    fields.map((field) => (
      <div className={colClass} key={field.name}>
        {renderField(field)}
      </div>
    ));

  const inProgress = previewInProgress || saveInProgress;
  const unitCount = units.length;
  const submitLabel = !isUpdate
    ? 'Submit'
    : needsVoucherPreview
      ? 'Preview Voucher'
      : 'Update';

  const renderAssetStep = () => (
    <StepSection
      number={1}
      title={isUpdate ? 'Assets Under Maintenance' : 'Select Assets'}
      subtitle={
        isUpdate
          ? 'Record the actual and spare parts cost for each asset'
          : 'Narrow by group and registration, then pick the assets and set the estimated cost for each'
      }
      done={isAssetStepDone}>
      <div className="row">
        {isUpdate ? (
          <>
            <div className="col-md-6">
              <ReadOnlyField
                label="Asset Group"
                value={savedInfo?.assetGroupName}
                placeholder="-"
              />
            </div>
            <div className="col-md-6">
              <ReadOnlyField
                label="Asset Registration"
                value={nameWithCode(
                  savedInfo?.assetName,
                  assetRegistrationCodeOf(savedInfo)
                )}
                placeholder="-"
              />
            </div>
          </>
        ) : (
          renderGrid(assetFields, 'col-md-6')
        )}
      </div>
      <MaintenanceUnitLines
        key={isUpdate ? 'update' : assetRegistrationId || 'no-registration'}
        control={control}
        errors={errors}
        fieldArray={unitFieldArray}
        units={units}
        unitOptions={unitOptions}
        isUpdate={isUpdate}
        costsRequired={needsVoucherPreview}
        disabled={!isUpdate && !assetRegistrationId}
        isLoading={Boolean(assetRegistrationId) && unitLoading}
        fallbackAssetName={assetName}
        error={errors.units?.message ?? errors.units?.root?.message}
      />
    </StepSection>
  );

  const renderDetailStep = () => (
    <StepSection
      number={2}
      title="Maintenance Details"
      subtitle={
        unitCount > 1
          ? `These details apply to all ${unitCount} selected assets`
          : 'Work order, schedule and the people involved'
      }
      done={false}>
      <GroupLabel>Work Order</GroupLabel>
      <div className="row">
        {renderGrid(workOrderFields, 'col-md-6')}
        {renderGrid(descriptionFields, 'col-md-6')}
      </div>

      <hr className="mt-0" />
      <GroupLabel>Schedule</GroupLabel>
      <div className="row">{renderGrid(scheduleFields, 'col-md-6 col-xl')}</div>

      <hr className="mt-0" />
      <GroupLabel>Service &amp; Approval</GroupLabel>
      <div className="row">
        {renderGrid(serviceFields, 'col-md-6 col-xl-3')}
      </div>

      {needsVoucherPreview && (
        <div
          className="d-flex align-items-start gap-2 rounded border p-2 small"
          style={{ background: 'var(--table-row-muted-bg)' }}>
          <BsFileEarmarkText className="mt-1 flex-shrink-0" />
          <span>
            Completing the work order generates a{' '}
            <strong>Journal Voucher</strong>. You will review it before the
            update is saved.
          </span>
        </div>
      )}
    </StepSection>
  );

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
    if (isUpdate && savedLoading) {
      return (
        <div className="text-center text-muted py-5">
          Loading maintenance...
        </div>
      );
    }
    if (isClosedWorkOrder) {
      return (
        <div className="text-center text-muted py-5">
          This work order is already completed or cancelled and can no longer be
          updated.
        </div>
      );
    }

    return (
      <form onSubmit={handleSubmit(onSubmit)}>
        {renderAssetStep()}
        {renderDetailStep()}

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
            disabled={inProgress || !isAssetStepDone}>
            {submitLabel}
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
              <h4 className="card-title">
                {isUpdate
                  ? 'Update Asset Maintenance'
                  : 'Create Asset Maintenance'}
              </h4>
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
        inProgress={updateInProgress}
        canSubmit={canAccess}
        title="Maintenance Voucher Preview"
        pdfFileName="Asset Maintenance Voucher"
        emptyMessage="No voucher was generated for this maintenance."
        confirmLabel="Confirm & Update"
      />
    </>
  );
};

export default AssetMaintenanceCreateOrModify;
