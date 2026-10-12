// --- third-party packages ---
import React, { useEffect, useMemo, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import get from 'lodash/get';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import {
  BsArrowLeft,
  BsCheckLg,
  BsFileEarmarkText,
  BsListCheck,
  BsPencilSquare,
  BsPlusLg,
  BsTools
} from 'react-icons/bs';
import { MdDeleteOutline } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import useGroupPartyOptions, {
  GROUP_PARTY
} from '@assetManagement/hooks/useGroupPartyOptions';
import usePost from '@assetManagement/hooks/use-post.hook';
import ASSET_TYPE_OPTIONS from '@assetManagement/Utils/asset_type';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { useUserContext } from '@/context/UserProvider';
import { getActiveBranch } from '@/utilities/localStorage';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonTable from '@accounting/components/common/CommonTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { notifySuccess } from '@accounting/utils/customToast';
import formatDate from '@accounting/utils/formatDate';
import useLoadingToast from '@accounting/utils/useLoadingToast';

// --- local ---
import AssetDisposalVoucherPreviewModal from '../AssetDisposal/components/AssetDisposalVoucherPreviewModal';
import WIPCostBreakdownModal from './components/WIPCostBreakdownModal';
import {
  buildExistingWipRow,
  buildNewWipRow,
  buildWipRegistrationPayload,
  formatAmount,
  normalizeWipVoucher,
  sumBreakdowns,
  toAmount,
  toWipOptions,
  wipTypeLabel
} from './WIPRegistration.config';
import { wipRegistrationSchema } from './wipRegistrationSchema';

const buildDefaultValues = () => ({
  assetGroupId: '',
  selectedWips: [],
  wips: [],
  remarks: ''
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

const RowTag = ({ isNew }) => (
  <span
    className="rounded-pill fw-semibold text-nowrap"
    style={{
      padding: '0.1rem 0.5rem',
      fontSize: '0.7rem',
      color: isNew ? '#1f9d63' : '#2f7de1',
      backgroundColor: isNew
        ? 'rgba(31, 157, 99, 0.12)'
        : 'rgba(47, 125, 225, 0.12)'
    }}>
    {isNew ? 'New' : 'Existing'}
  </span>
);

const AddWipButton = ({ onClick }) => (
  <button
    type="button"
    className="btn btn-sm w-100 d-inline-flex align-items-center justify-content-center gap-2 fw-semibold"
    style={{
      border: '1px dashed var(--primary)',
      color: 'var(--primary)',
      background: 'var(--rgba-primary-1)'
    }}
    onClick={onClick}>
    <BsPlusLg size={14} /> Add New WIP
  </button>
);

const RequiredLabel = ({ text }) => (
  <>
    {text} <span className="text-danger">*</span>
  </>
);

const WIPRegistrationCreate = () => {
  const navigate = useNavigate();
  const { userData } = useUserContext();
  const { hasAddPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, CREATE } = BREADCRUMB_TEXT.wipRegistration;

  const currencyCode = getActiveBranch()?.currencyCode ?? '';

  const [breakdownRowKey, setBreakdownRowKey] = useState(null);
  const [previewVoucher, setPreviewVoucher] = useState(null);
  const [pendingPayload, setPendingPayload] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    getValues,
    watch,
    trigger,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(wipRegistrationSchema),
    defaultValues: buildDefaultValues()
  });

  const assetGroupId = watch('assetGroupId');
  const selectedWips = watch('selectedWips');
  const wips = watch('wips') ?? [];

  const hasGroup = Boolean(assetGroupId) && hasAddPermission;

  const { data: assetGroupRes } = useGET(
    API.ASSET_GROUP_DROPDOWN,
    null,
    hasAddPermission
  );
  const assetGroupOptions = assetGroupRes?.data ?? [];

  const { data: groupRes } = useGET(
    `${API.ASSET_GROUP_GET}/${assetGroupId}`,
    null,
    hasGroup
  );
  const groupAssetType = hasGroup ? (groupRes?.data?.assetType ?? '') : '';

  const { data: wipRes, isLoading: wipLoading } = useGET(
    API.WIP_REGISTRATION_DROPDOWN,
    { assetGroupId, includeCompleted: false },
    hasGroup
  );
  const wipOptions = useMemo(
    () => (hasGroup ? toWipOptions(wipRes?.data) : []),
    [wipRes, hasGroup]
  );

  const {
    reconGlId,
    options: supplierOptions,
    isLoading: supplierLoading,
    placeholder: supplierPlaceholder
  } = useGroupPartyOptions(GROUP_PARTY.SUPPLIER, assetGroupId, {
    groupEnabled: hasAddPermission
  });

  useEffect(() => {
    const current = getValues('wips') ?? [];
    const existing = (selectedWips ?? []).map(
      (option) =>
        current.find(
          (wip) => String(wip?.wipRegistrationId) === String(option?.value)
        ) ?? buildExistingWipRow(option, groupAssetType)
    );
    const next = [
      ...existing,
      ...current.filter((wip) => !wip?.wipRegistrationId)
    ];
    const unchanged =
      next.length === current.length &&
      next.every((wip, index) => wip === current[index]);
    if (!unchanged) setValue('wips', next);
  }, [selectedWips, getValues, setValue]);

  useEffect(() => {
    if (!groupAssetType) return;
    (getValues('wips') ?? []).forEach((wip, index) => {
      if (!wip?.wipType) setValue(`wips.${index}.wipType`, groupAssetType);
    });
  }, [groupAssetType, getValues, setValue]);

  const handleAssetGroupChange = () => {
    setValue('selectedWips', []);
    setValue('wips', []);
  };

  const handleAddNewWip = () => {
    setValue('wips', [
      ...(getValues('wips') ?? []),
      buildNewWipRow(groupAssetType)
    ]);
  };

  const handleRemoveWip = (row) => {
    if (row?.wipRegistrationId) {
      setValue(
        'selectedWips',
        (getValues('selectedWips') ?? []).filter(
          (option) => String(option?.value) !== String(row.wipRegistrationId)
        )
      );
      return;
    }
    setValue(
      'wips',
      (getValues('wips') ?? []).filter((wip) => wip?.rowKey !== row?.rowKey)
    );
  };

  const breakdownIndex = wips.findIndex(
    (wip) => wip?.rowKey === breakdownRowKey
  );
  const breakdownWip = breakdownIndex >= 0 ? wips[breakdownIndex] : null;

  const handleSaveBreakdown = (lines) => {
    if (breakdownIndex < 0) return;
    const path = `wips.${breakdownIndex}.breakdowns`;
    setValue(path, lines);
    setValue(`wips.${breakdownIndex}.cost`, sumBreakdowns(lines));
    if (get(errors, path)) trigger(path);
    setBreakdownRowKey(null);
  };

  const fnClear = () => {
    reset(buildDefaultValues());
    setPreviewVoucher(null);
    setPendingPayload(null);
  };

  const onPrepareSuccess = (_message, data) => {
    setPreviewVoucher(normalizeWipVoucher(data));
    setShowPreview(true);
  };

  const { mutate: prepareTransaction, isLoading: prepareInProgress } = usePost(
    API.WIP_REGISTRATION_PREPARE_TRANSACTION,
    onPrepareSuccess
  );

  const onConfirmSuccess = (message) => {
    notifySuccess(message || 'WIP registered successfully');
    setShowPreview(false);
    navigate(-1);
  };

  const { mutate: confirmRegistration, isLoading: confirmInProgress } = usePost(
    API.WIP_REGISTRATION_CONFIRM,
    onConfirmSuccess
  );

  useLoadingToast(prepareInProgress, 'Preparing voucher...');
  useLoadingToast(confirmInProgress, 'Submitting...');

  const onPrepare = (data) => {
    const payload = buildWipRegistrationPayload(data);
    setPendingPayload(payload);
    prepareTransaction(payload);
  };

  const handleConfirm = () => {
    if (pendingPayload) confirmRegistration(pendingPayload);
  };

  const wipPlaceholder = !assetGroupId
    ? 'Select asset group first'
    : wipLoading
      ? 'Loading...'
      : wipOptions.length
        ? 'Select existing WIP'
        : 'No open WIP in this group';

  const selectionFields = [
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
      label: 'WIP Registration',
      name: 'selectedWips',
      type: 'searchableMultiselectDropdown',
      options: wipOptions,
      disabled: !assetGroupId,
      isLoading: hasGroup && wipLoading,
      overrideStrings: {
        selectSomeItems: wipPlaceholder,
        allItemsAreSelected: 'All WIPs are selected',
        noOptions: 'No WIP found'
      }
    }
  ];

  const wipRows = wips.map((wip, index) => ({
    ...wip,
    id: wip?.rowKey,
    rowIndex: index
  }));

  const rowField = (row, field) => `wips.${row.rowIndex}.${field}`;

  const wipHeadings = [
    {
      label: <RequiredLabel text="WIP Name" />,
      key: 'wipName',
      render: (_value, row) =>
        row.wipRegistrationId ? (
          <div style={{ minWidth: '12rem' }}>
            <div className="d-flex align-items-center gap-2">
              <span className="fw-semibold">{row.wipName}</span>
              <RowTag isNew={false} />
            </div>
            {row.wipaCode && (
              <small className="text-muted">{row.wipaCode}</small>
            )}
          </div>
        ) : (
          <div
            className="d-flex align-items-start gap-2"
            style={{ minWidth: '14rem' }}>
            <div className="flex-grow-1">
              <CommonInputFields
                control={control}
                errors={errors}
                nestedData
                noBottomMargin
                type="text"
                name={rowField(row, 'wipName')}
                placeholder="New WIP name"
              />
            </div>
            <span className="pt-2">
              <RowTag isNew />
            </span>
          </div>
        )
    },
    {
      label: 'Serial / Model No',
      key: 'serialOrModelNo',
      render: (value, row) =>
        row.wipRegistrationId ? (
          value || '-'
        ) : (
          <div style={{ minWidth: '10rem' }}>
            <CommonInputFields
              control={control}
              errors={errors}
              nestedData
              noBottomMargin
              type="text"
              name={rowField(row, 'serialOrModelNo')}
              placeholder="Serial / Model No"
            />
          </div>
        )
    },
    {
      label: <RequiredLabel text="WIP Type" />,
      key: 'wipType',
      render: (value, row) =>
        row.wipRegistrationId && row.wipTypeLocked ? (
          wipTypeLabel(value) || '-'
        ) : (
          <div style={{ minWidth: '9rem' }}>
            <CommonInputFields
              control={control}
              errors={errors}
              nestedData
              noBottomMargin
              type="searchableDropdown"
              name={rowField(row, 'wipType')}
              options={ASSET_TYPE_OPTIONS}
              labelKey="label"
              valueKey="value"
              placeholder="Select Type"
            />
          </div>
        )
    },
    {
      label: 'Start Date',
      key: 'startDate',
      render: (value, row) =>
        row.wipRegistrationId ? (
          formatDate(value) || '-'
        ) : (
          <div style={{ minWidth: '10rem' }}>
            <CommonInputFields
              control={control}
              errors={errors}
              nestedData
              noBottomMargin
              type="datePicker"
              name={rowField(row, 'startDate')}
            />
          </div>
        )
    },
    {
      label: 'Current Cost',
      key: 'currentCost',
      className: 'text-end',
      render: (value) => formatAmount(value)
    },
    {
      label: <RequiredLabel text="Cost" />,
      key: 'cost',
      className: 'text-center',
      render: (_value, row) => {
        const lineCount = row.breakdowns?.length ?? 0;
        const breakdownError = get(
          errors,
          rowField(row, 'breakdowns')
        )?.message;
        return (
          <div style={{ minWidth: '9rem' }}>
            <button
              type="button"
              className={`btn btn-sm d-inline-flex align-items-center gap-2 ${
                lineCount ? 'btn-outline-primary' : 'btn-primary'
              }`}
              onClick={() => setBreakdownRowKey(row.rowKey)}>
              {lineCount ? (
                <>
                  <BsPencilSquare size={14} />
                  <span className="fw-semibold">
                    {formatAmount(sumBreakdowns(row.breakdowns))}
                  </span>
                </>
              ) : (
                <>
                  <BsListCheck size={14} /> Add Cost
                </>
              )}
            </button>
            <div className="small text-muted mt-1">
              {lineCount
                ? `${lineCount} line${lineCount > 1 ? 's' : ''}`
                : 'No breakdown yet'}
            </div>
            {breakdownError && (
              <div className="small text-danger">{breakdownError}</div>
            )}
          </div>
        );
      }
    },
    {
      label: 'Cost After',
      key: 'costAfter',
      className: 'text-end',
      render: (_value, row) => (
        <span className="fw-semibold">
          {formatAmount(
            toAmount(row.currentCost) + sumBreakdowns(row.breakdowns)
          )}
        </span>
      )
    },
    {
      label: 'Action',
      key: 'action',
      className: 'text-center',
      render: (_value, row) => (
        <button
          type="button"
          className="btn btn-danger btn-xs sharp"
          title="Remove"
          onClick={() => handleRemoveWip(row)}>
          <MdDeleteOutline size={16} />
        </button>
      )
    }
  ];

  const totalCurrent = wips.reduce(
    (sum, wip) => sum + toAmount(wip?.currentCost),
    0
  );
  const totalCost = wips.reduce(
    (sum, wip) => sum + sumBreakdowns(wip?.breakdowns),
    0
  );

  const hasWips = wips.length > 0;
  const wipsError = errors?.wips?.message;

  const renderField = (field) => (
    <CommonInputFields
      key={field.name}
      control={control}
      errors={errors}
      floatingLabel
      {...field}
    />
  );

  const inProgress = prepareInProgress || confirmInProgress;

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
              <h4 className="card-title">Add Renovation</h4>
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
                <form onSubmit={handleSubmit(onPrepare)}>
                  <StepSection
                    number={1}
                    title="Select WIP"
                    subtitle="Pick the asset group, then choose the existing WIPs to add cost to"
                    done={hasWips}>
                    <div className="row">
                      {selectionFields.map((field) => (
                        <div className="col-lg-6" key={field.name}>
                          {renderField(field)}
                        </div>
                      ))}
                    </div>
                  </StepSection>

                  <StepSection
                    number={2}
                    title={`WIP Details (${wips.length})`}
                    subtitle={
                      hasWips
                        ? 'Enter the cost breakdown for each WIP'
                        : 'Complete step 1 to continue'
                    }
                    done={false}
                    action={
                      hasWips && (
                        <div className="d-flex align-items-center gap-2 small">
                          <span className="text-muted">Cost added</span>
                          <span className="fw-bold">
                            {formatAmount(totalCost)}
                          </span>
                        </div>
                      )
                    }>
                    {hasWips ? (
                      <CommonTable
                        headings={wipHeadings}
                        data={wipRows}
                        isLoading={false}
                        page={1}
                        size={wipRows.length || 1}
                        disablePagination>
                        <tr>
                          <td colSpan={9} className="p-2">
                            <AddWipButton onClick={handleAddNewWip} />
                          </td>
                        </tr>
                        <tr className="fw-bold">
                          <td colSpan={5}>Total</td>
                          <td className="text-end">
                            {formatAmount(totalCurrent)}
                          </td>
                          <td className="text-center">
                            {formatAmount(totalCost)}
                          </td>
                          <td className="text-end">
                            {formatAmount(totalCurrent + totalCost)}
                          </td>
                          <td />
                        </tr>
                      </CommonTable>
                    ) : assetGroupId ? (
                      <div className="d-flex flex-column align-items-center gap-3 py-3">
                        <div className="d-flex align-items-center gap-2 text-muted">
                          <BsTools size={20} />
                          Select an existing WIP above, or start a new one.
                        </div>
                        <AddWipButton onClick={handleAddNewWip} />
                      </div>
                    ) : (
                      <div className="d-flex align-items-center gap-2 text-muted py-3">
                        <BsTools size={20} />
                        Select an asset group to add WIPs.
                      </div>
                    )}
                    {wipsError && (
                      <div className="small text-danger mt-2">{wipsError}</div>
                    )}
                  </StepSection>

                  <StepSection
                    number={3}
                    title="Remarks"
                    subtitle="Scope of work, contract reference, etc."
                    done={false}>
                    {renderField({
                      name: 'remarks',
                      type: 'textarea',
                      placeholder: 'Scope of work, contract reference, etc.',
                      maxLength: 1000
                    })}

                    <div
                      className="d-flex align-items-start gap-2 rounded border p-2 small"
                      style={{ background: 'var(--table-row-muted-bg)' }}>
                      <BsFileEarmarkText className="mt-1 flex-shrink-0" />
                      <span>
                        On submit, the cost is added to the WIP balance and a{' '}
                        <strong>Journal Voucher in Unposted state</strong> is
                        created. No depreciation is charged until the WIP is
                        capitalized.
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
                      disabled={inProgress || !hasWips}>
                      Preview
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      <WIPCostBreakdownModal
        show={Boolean(breakdownWip)}
        onClose={() => setBreakdownRowKey(null)}
        onSave={handleSaveBreakdown}
        wipLabel={breakdownWip?.wipaCode || breakdownWip?.wipName || 'New WIP'}
        initialLines={breakdownWip?.breakdowns ?? []}
        supplierOptions={supplierOptions}
        supplierLoading={supplierLoading}
        supplierPlaceholder={supplierPlaceholder}
        supplierReadOnly={!reconGlId}
        currencyCode={currencyCode}
      />

      <AssetDisposalVoucherPreviewModal
        show={showPreview}
        onClose={() => setShowPreview(false)}
        voucher={previewVoucher}
        currencyCode={currencyCode}
        userName={userData?.userName ?? ''}
        onConfirm={handleConfirm}
        inProgress={confirmInProgress}
        canSubmit={hasAddPermission}
        title="WIP Voucher Preview"
        pdfFileName="WIP Registration Voucher"
        emptyMessage="No voucher was generated for this WIP registration."
        confirmLabel="Confirm"
      />
    </>
  );
};

export default WIPRegistrationCreate;
