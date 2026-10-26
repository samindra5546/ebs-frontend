// --- third-party packages ---
import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect, useMemo, useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { BsArrowLeft, BsClockHistory, BsLockFill } from 'react-icons/bs';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import usePost from '@assetManagement/hooks/use-post.hook';
import useFilteredGlOptions from '@assetManagement/hooks/useFilteredGlOptions';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';
import formatAmountInput from '@assetManagement/Utils/formatAmountInput';
import {
  GL_FILTERS,
  glPlaceholder
} from '@assetManagement/Utils/glAccountFilters';

// --- other modules ---
import { useUserContext } from '@/context/UserProvider';
import { getActiveBranch } from '@/utilities/localStorage';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonTable from '@accounting/components/common/CommonTable';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import formatDate from '@accounting/utils/formatDate';
import amountFormatter from '@accounting/utils/other-text';
import useLoadingToast from '@accounting/utils/useLoadingToast';

// --- local ---
import {
  normalizePreviewVouchers,
  toIsoOrNull
} from '../AssetDisposal/AssetDisposal.config';
import AssetDisposalVoucherPreviewModal from '../AssetDisposal/components/AssetDisposalVoucherPreviewModal';
import assetRegistrationOtherCostSchema from './assetRegistrationOtherCostSchema';

const COST_GL_FILTERS = {
  installationGlId: GL_FILTERS.cashAndBank,
  carryingGlId: GL_FILTERS.cashAndBank,
  otherCostGlId: GL_FILTERS.cashAndBank
};

const COST_TYPES = [
  {
    key: 'installationCost',
    lockKey: 'isInstallationCostLocked',
    glKey: 'installationGlId',
    title: 'Installation Cost'
  },
  {
    key: 'carryingCost',
    lockKey: 'isCarryingCostLocked',
    glKey: 'carryingGlId',
    title: 'Carrying Cost'
  },
  {
    key: 'otherCost',
    lockKey: 'isOtherCostLocked',
    glKey: 'otherCostGlId',
    title: 'Other Cost'
  }
];

const toNumber = (value) => {
  const num = Number(value);
  return Number.isNaN(num) ? 0 : num;
};

const isLocked = (unit, type) =>
  unit?.[type.lockKey] ?? toNumber(unit?.[type.key]) > 0;

const fieldName = (key, unitId) => `${key}_${unitId}`;

const validDateOrNull = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime()) || date.getFullYear() < 1900) return null;
  return date;
};

const buildFormValues = (info, units, acquisitionDate = null) => ({
  installationGlId: info?.installationGlId ?? '',
  carryingGlId: info?.carryingGlId ?? '',
  otherCostGlId: info?.otherCostGlId ?? '',
  transDate: acquisitionDate,
  remarks: '',
  ...Object.fromEntries(
    units.flatMap((unit) => [
      [fieldName('location', unit.unitId), unit.location ?? ''],
      [fieldName('remarks', unit.unitId), unit.remarks ?? ''],
      ...COST_TYPES.map((type) => [
        fieldName(type.key, unit.unitId),
        isLocked(unit, type) ? String(toNumber(unit[type.key])) : ''
      ])
    ])
  )
});

const CostTotalCard = ({ title, existing, added, children }) => (
  <div className="border rounded p-3 h-100">
    <h5 className="mb-3">{title}</h5>
    <div className="d-flex justify-content-between small text-muted mb-1">
      <span>Already booked</span>
      <span>{amountFormatter(existing)}</span>
    </div>
    <div className="d-flex justify-content-between mb-3">
      <span className="fw-semibold">New in this entry</span>
      <span className="fw-bold">{amountFormatter(added)}</span>
    </div>
    {children}
  </div>
);

const AssetRegistrationOtherCost = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { userData } = useUserContext();
  const rowInfo = location.state?.data ?? {};
  const assetId = rowInfo?.id;

  const { MOTHER_MENU, ACTIVE_MENU } = BREADCRUMB_TEXT.assetRegistration;

  const currencyCode = getActiveBranch()?.currencyCode ?? '';

  const [previewVoucher, setPreviewVoucher] = useState(null);
  const [pendingPayload, setPendingPayload] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [lastVoucherNo, setLastVoucherNo] = useState('');

  const {
    data: costRes,
    isLoading: costLoading,
    refetch: refetchCost
  } = useGET(
    `${API.ASSET_REGISTRATION_GET_ASSET_DETAIL_COST}/${assetId}`,
    null,
    Boolean(assetId)
  );
  const INFO = costRes?.data ?? {};
  const units = useMemo(() => INFO.units ?? [], [INFO.units]);

  const { data: assetRes } = useGET(
    `${API.ASSET_REGISTRATION_GET}/${assetId}`,
    null,
    Boolean(assetId)
  );
  const acquisitionDate = validDateOrNull(
    assetRes?.data?.dateOfAcquisition ?? rowInfo?.dateOfAcquisition
  );

  const { getOptions: getGlOptions, isLoading: isGlLoading } =
    useFilteredGlOptions(COST_GL_FILTERS);

  const openCostFields = useMemo(
    () =>
      Object.fromEntries(
        COST_TYPES.map((type) => [
          type.glKey,
          units
            .filter((unit) => !isLocked(unit, type))
            .map((unit) => fieldName(type.key, unit.unitId))
        ])
      ),
    [units]
  );

  const {
    control,
    watch,
    reset,
    getValues,
    setValue,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(assetRegistrationOtherCostSchema),
    defaultValues: buildFormValues({}, []),
    context: { openCostFields, acquisitionDate }
  });

  useEffect(() => {
    if (!costRes?.data) return;
    reset(
      buildFormValues(costRes.data, costRes.data.units ?? [], acquisitionDate)
    );
  }, [costRes, reset]);

  const acquisitionTime = acquisitionDate?.getTime() ?? null;

  useEffect(() => {
    if (!acquisitionTime || getValues('transDate')) return;
    setValue('transDate', new Date(acquisitionTime));
  }, [acquisitionTime, getValues, setValue]);

  const values = watch();

  const totals = COST_TYPES.map((type) => {
    const existing = units.reduce(
      (sum, unit) =>
        sum + (isLocked(unit, type) ? toNumber(unit[type.key]) : 0),
      0
    );
    const added = (openCostFields[type.glKey] ?? []).reduce(
      (sum, name) => sum + toNumber(values?.[name]),
      0
    );
    return { ...type, existing, added };
  });
  const totalByKey = Object.fromEntries(totals.map((t) => [t.glKey, t]));
  const newTotal = totals.reduce((sum, t) => sum + t.added, 0);
  const existingTotal = totals.reduce((sum, t) => sum + t.existing, 0);

  const buildPayload = (data) => ({
    assetId,
    transDate: toIsoOrNull(data.transDate),
    installationGlId:
      totalByKey.installationGlId.added > 0 ? data.installationGlId : null,
    carryingGlId: totalByKey.carryingGlId.added > 0 ? data.carryingGlId : null,
    otherCostGlId:
      totalByKey.otherCostGlId.added > 0 ? data.otherCostGlId : null,
    remarks: data.remarks?.trim() || null,
    assetDetailCost: units.map((unit) => ({
      assetDetailsId: unit.unitId,
      location: data[fieldName('location', unit.unitId)]?.trim() ?? '',
      ...Object.fromEntries(
        COST_TYPES.map((type) => [
          type.key,
          isLocked(unit, type)
            ? toNumber(unit[type.key])
            : toNumber(data[fieldName(type.key, unit.unitId)])
        ])
      ),
      remarks: data[fieldName('remarks', unit.unitId)]?.trim() ?? ''
    }))
  });

  const hasTextChanges = (data) =>
    units.some(
      (unit) =>
        (data[fieldName('location', unit.unitId)]?.trim() ?? '') !==
          (unit.location ?? '').trim() ||
        (data[fieldName('remarks', unit.unitId)]?.trim() ?? '') !==
          (unit.remarks ?? '').trim()
    );

  const onSubmitSuccess = (message, response) => {
    const voucherNo = response?.voucherNo ?? '';
    setLastVoucherNo(voucherNo);
    notifySuccess(
      voucherNo
        ? `${message || 'Additional cost saved'} (Voucher ${voucherNo})`
        : message || 'Asset cost updated successfully'
    );
    setShowPreview(false);
    setPreviewVoucher(null);
    setPendingPayload(null);
    refetchCost();
  };

  const { mutate: submitCost, isLoading: submitInProgress } = usePost(
    API.ASSET_OTHER_COST_SUBMIT,
    onSubmitSuccess
  );

  const onPreviewSuccess = (_message, response) => {
    setPreviewVoucher(normalizePreviewVouchers(response)[0] ?? null);
    setShowPreview(true);
  };

  const { mutate: previewCost, isLoading: previewInProgress } = usePost(
    API.ASSET_OTHER_COST_PREVIEW,
    onPreviewSuccess
  );

  useLoadingToast(previewInProgress, 'Preparing voucher...');
  useLoadingToast(submitInProgress, 'Saving...');

  const onSubmit = (data) => {
    if (!units.length) {
      notifyError('This asset has no units to update.');
      return;
    }
    const payload = buildPayload(data);
    if (newTotal > 0) {
      setPendingPayload(payload);
      previewCost(payload);
      return;
    }
    if (hasTextChanges(data)) {
      submitCost(payload);
      return;
    }
    notifyError(
      'Nothing to save. Enter a new cost or change a location / remarks.'
    );
  };

  const handleConfirm = () => {
    if (pendingPayload) submitCost(pendingPayload);
  };

  const handleHistory = () => {
    navigate('/asset-registration/other-cost-history', {
      state: { data: rowInfo }
    });
  };

  const renderCostInput = (type, unit) => {
    const locked = isLocked(unit, type);
    return (
      <div
        className="d-flex align-items-center gap-1"
        style={{ maxWidth: '14rem' }}>
        <div className="flex-grow-1">
          <CommonInputFields
            control={control}
            noBottomMargin
            type="text"
            style={{ textAlign: 'right' }}
            name={fieldName(type.key, unit.unitId)}
            placeholder="0.00"
            disabled={locked}
            onChangeCustom={formatAmountInput}
          />
        </div>
        {locked && (
          <BsLockFill
            className="text-muted flex-shrink-0"
            size={12}
            title="Already booked - cannot be changed"
          />
        )}
      </div>
    );
  };

  const unitHeadings = [
    { label: 'Asset ID', key: 'unitCode' },
    {
      label: 'Location',
      key: 'location',
      render: (_value, unit) => (
        <div style={{ maxWidth: '10rem' }}>
          <CommonInputFields
            control={control}
            noBottomMargin
            type="text"
            name={fieldName('location', unit.unitId)}
            maxLength={200}
          />
        </div>
      )
    },
    {
      label: 'Asset Unit Price',
      key: 'unitCost',
      render: (value) => (
        <div style={{ maxWidth: '14rem' }}>
          <Form.Control value={value ?? ''} disabled readOnly />
        </div>
      )
    },
    ...COST_TYPES.map((type) => ({
      label:
        type.key === 'installationCost' ? 'Cost of Installation' : type.title,
      key: type.key,
      render: (_value, unit) => renderCostInput(type, unit)
    })),
    {
      label: 'Remarks',
      key: 'remarks',
      render: (_value, unit) => (
        <div style={{ maxWidth: '16rem' }}>
          <CommonInputFields
            control={control}
            noBottomMargin
            type="text"
            name={fieldName('remarks', unit.unitId)}
            maxLength={1000}
          />
        </div>
      )
    }
  ];

  const inProgress = previewInProgress || submitInProgress;

  return (
    <>
      <AccPageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={ACTIVE_MENU}
        subMenus={['Other Cost']}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <div>
                <h4 className="card-title mb-0">Update Other Cost</h4>
                <small className="text-muted">
                  Editing: {INFO.assetCode} — {INFO.assetName}
                </small>
              </div>
              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-info btn-sm d-inline-flex align-items-center gap-2"
                  onClick={handleHistory}>
                  <BsClockHistory size={16} /> Cost History
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm d-inline-flex align-items-center gap-2"
                  onClick={() => navigate('/asset-registration')}>
                  <BsArrowLeft size={18} /> Back to List
                </button>
              </div>
            </div>

            <div className="card-body">
              {lastVoucherNo && (
                <div
                  className="rounded border p-2 mb-3 small"
                  style={{ background: 'var(--table-row-muted-bg)' }}>
                  Last entry saved with voucher <strong>{lastVoucherNo}</strong>{' '}
                  (Unposted). The saved costs are now locked below.
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="row">
                  {totals.map((type) => {
                    const options = getGlOptions(type.glKey, watch(type.glKey));
                    return (
                      <div className="col-lg-3 col-md-6 mb-3" key={type.glKey}>
                        <CostTotalCard
                          title={`Total ${type.title}`}
                          existing={type.existing}
                          added={type.added}>
                          <CommonInputFields
                            control={control}
                            errors={errors}
                            name={type.glKey}
                            type="searchableDropdown"
                            floatingLabel
                            label="GL Name & Code"
                            options={options}
                            labelKey="displayLabel"
                            valueKey="id"
                            placeholder={glPlaceholder(isGlLoading, options)}
                            required={type.added > 0}
                            readOnly={!(type.added > 0)}
                          />
                        </CostTotalCard>
                      </div>
                    );
                  })}

                  <div className="col-lg-3 col-md-6 mb-3">
                    <CostTotalCard
                      title="All Total Cost"
                      existing={existingTotal}
                      added={newTotal}>
                      <small className="text-muted">
                        Only the new amounts go into this entry&apos;s voucher.
                      </small>
                    </CostTotalCard>
                  </div>
                </div>

                <div className="row">
                  <div className="col-lg-3 col-md-6">
                    <CommonInputFields
                      control={control}
                      errors={errors}
                      name="transDate"
                      type="datePicker"
                      floatingLabel
                      label="Transaction Date"
                      min={acquisitionDate}
                      max={new Date()}
                      required
                    />
                    {acquisitionDate && (
                      <small className="text-muted d-block mt-n2 mb-3">
                        On or after the acquisition date (
                        {formatDate(acquisitionDate)})
                      </small>
                    )}
                  </div>
                  <div className="col-lg-9 col-md-6">
                    <CommonInputFields
                      control={control}
                      errors={errors}
                      name="remarks"
                      type="text"
                      floatingLabel
                      label="Remarks"
                      placeholder="e.g. Installation by vendor X"
                      maxLength={1000}
                    />
                  </div>
                </div>

                <div className="border rounded p-3">
                  <h5 className="mb-1">
                    Update Individual Units — {INFO.assetName}
                  </h5>
                  <small className="text-muted d-block mb-3">
                    A cost that is already booked is locked and cannot be
                    changed here.
                  </small>

                  <CommonTable
                    headings={unitHeadings}
                    data={units}
                    isLoading={costLoading}
                    page={1}
                    size={units.length || 1}
                    disablePagination
                  />
                </div>

                <div className="d-flex justify-content-center gap-3 mt-4">
                  <Button
                    type="button"
                    variant="danger"
                    onClick={() => navigate(-1)}
                    disabled={inProgress}>
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="success"
                    disabled={inProgress || costLoading || !units.length}>
                    {newTotal > 0 ? 'Preview' : 'Save'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      <AssetDisposalVoucherPreviewModal
        show={showPreview}
        onClose={() => setShowPreview(false)}
        voucher={previewVoucher}
        currencyCode={currencyCode}
        userName={userData?.userName ?? ''}
        onConfirm={handleConfirm}
        inProgress={submitInProgress}
        title="Additional Cost Voucher Preview"
        pdfFileName="Asset Additional Cost Voucher"
        emptyMessage="No voucher was generated for these costs."
        confirmLabel="Confirm"
      />
    </>
  );
};

export default AssetRegistrationOtherCost;
