// --- third-party packages ---
import React, { useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Spinner } from 'react-bootstrap';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { BsArrowLeft, BsFileEarmarkText } from 'react-icons/bs';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import useGroupPartyOptions, {
  GROUP_PARTY
} from '@assetManagement/hooks/useGroupPartyOptions';
import usePost from '@assetManagement/hooks/use-post.hook';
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
import AssetDisposalVoucherPreviewModal from '../AssetDisposal/components/AssetDisposalVoucherPreviewModal';
import BreakdownLinesEditor from './components/BreakdownLinesEditor';
import {
  CostAdditionHistory,
  countBreakdowns,
  getCostAdditions,
  WIPInfoPanel
} from './components/WIPReadOnlyInfo';
import {
  buildBreakdownLine,
  buildWipUpdatePayload,
  formatAmount,
  normalizeWipVoucher,
  sumBreakdowns,
  toAmount
} from './WIPRegistration.config';
import { wipUpdateSchema } from './wipRegistrationSchema';

const buildDefaultValues = () => ({
  lines: [buildBreakdownLine()],
  transDate: new Date(),
  remarks: ''
});

const SectionCard = ({ title, subtitle, action, children }) => (
  <div className="border rounded p-3 mb-3">
    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
      <div>
        <h5 className="mb-0">{title}</h5>
        {subtitle && <small className="text-muted">{subtitle}</small>}
      </div>
      {action}
    </div>
    {children}
  </div>
);

const WIPRegistrationUpdate = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { userData } = useUserContext();
  const rowInfo = location.state?.data ?? {};
  const id = rowInfo?.id;

  const { hasUpdatePermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, UPDATE } = BREADCRUMB_TEXT.wipRegistration;

  const currencyCode = getActiveBranch()?.currencyCode ?? '';

  const [previewVoucher, setPreviewVoucher] = useState(null);
  const [pendingPayload, setPendingPayload] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  const { data, isLoading } = useGET(
    `${API.WIP_REGISTRATION_GET}/${id}`,
    null,
    Boolean(id) && hasUpdatePermission
  );
  const info = data?.data ?? rowInfo;
  const costAdditions = getCostAdditions(info);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(wipUpdateSchema),
    defaultValues: buildDefaultValues()
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'lines' });
  const lines = useWatch({ control, name: 'lines' });

  const {
    reconGlId,
    options: supplierOptions,
    isLoading: supplierLoading,
    placeholder: supplierPlaceholder
  } = useGroupPartyOptions(GROUP_PARTY.SUPPLIER, info?.assetGroupId, {
    groupEnabled: hasUpdatePermission
  });

  const fnClear = () => {
    reset(buildDefaultValues());
    setPreviewVoucher(null);
    setPendingPayload(null);
  };

  const onPrepareSuccess = (_message, response) => {
    setPreviewVoucher(normalizeWipVoucher(response));
    setShowPreview(true);
  };

  const { mutate: prepareTransaction, isLoading: prepareInProgress } = usePost(
    API.WIP_REGISTRATION_PREPARE_TRANSACTION,
    onPrepareSuccess
  );

  const onConfirmSuccess = (message) => {
    notifySuccess(message || 'Renovation updated successfully');
    setShowPreview(false);
    navigate(-1);
  };

  const { mutate: confirmRegistration, isLoading: confirmInProgress } = usePost(
    API.WIP_REGISTRATION_CONFIRM,
    onConfirmSuccess
  );

  useLoadingToast(prepareInProgress, 'Preparing voucher...');
  useLoadingToast(confirmInProgress, 'Submitting...');

  const onPrepare = (formData) => {
    const payload = buildWipUpdatePayload(info, formData);
    setPendingPayload(payload);
    prepareTransaction(payload);
  };

  const handleConfirm = () => {
    if (pendingPayload) confirmRegistration(pendingPayload);
  };

  const newCost = sumBreakdowns(lines);
  const inProgress = prepareInProgress || confirmInProgress;

  const renderBody = () => {
    if (!hasUpdatePermission) return <UnauthorizedError />;
    if (!id) {
      return (
        <div className="text-center text-muted py-5">
          No WIP selected. Go back to the list and choose one.
        </div>
      );
    }
    if (isLoading) {
      return (
        <div className="d-flex justify-content-center py-5">
          <Spinner animation="border" />
        </div>
      );
    }

    return (
      <form onSubmit={handleSubmit(onPrepare)}>
        <WIPInfoPanel info={info} />

        <SectionCard
          title={`Existing Cost Additions (${costAdditions.length}) · Breakdown Lines (${countBreakdowns(costAdditions)})`}
          subtitle="Already booked against this WIP - read only">
          <CostAdditionHistory costAdditions={costAdditions} />
        </SectionCard>

        <SectionCard
          title="Add New Cost Breakdown"
          subtitle="Only new cost lines can be added"
          action={
            <div className="d-flex align-items-center gap-3 small">
              <span>
                <span className="text-muted me-1">Current</span>
                <span className="fw-semibold">
                  {formatAmount(info?.totalCost)}
                </span>
              </span>
              <span>
                <span className="text-muted me-1">Cost After</span>
                <span className="fw-bold">
                  {formatAmount(toAmount(info?.totalCost) + newCost)}
                </span>
              </span>
            </div>
          }>
          <BreakdownLinesEditor
            control={control}
            errors={errors}
            fields={fields}
            append={append}
            remove={remove}
            lines={lines}
            supplierOptions={supplierOptions}
            supplierLoading={supplierLoading}
            supplierPlaceholder={supplierPlaceholder}
            supplierReadOnly={!reconGlId}
            currencyCode={currencyCode}
            totalLabel="New Cost"
          />
        </SectionCard>

        <SectionCard
          title="Transaction Date & Remarks"
          subtitle="Voucher date, scope of work, contract reference, etc.">
          <CommonInputFields
            control={control}
            errors={errors}
            floatingLabel
            label="Transaction Date"
            name="transDate"
            type="datePicker"
            required
          />

          <CommonInputFields
            control={control}
            errors={errors}
            floatingLabel
            name="remarks"
            type="textarea"
            placeholder="Scope of work, contract reference, etc."
            maxLength={1000}
          />

          <div
            className="d-flex align-items-start gap-2 rounded border p-2 small"
            style={{ background: 'var(--table-row-muted-bg)' }}>
            <BsFileEarmarkText className="mt-1 flex-shrink-0" />
            <span>
              On submit, the new cost is added to the WIP balance and a{' '}
              <strong>Journal Voucher in Unposted state</strong> is created.
            </span>
          </div>
        </SectionCard>

        <div className="d-flex justify-content-center gap-3 mt-4">
          <Button
            type="button"
            variant="danger"
            onClick={fnClear}
            disabled={inProgress}>
            Clear
          </Button>
          <Button type="submit" variant="success" disabled={inProgress}>
            Preview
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
        subMenus={[UPDATE]}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h4 className="card-title">Update Renovation</h4>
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
        currencyCode={currencyCode}
        userName={userData?.userName ?? ''}
        onConfirm={handleConfirm}
        inProgress={confirmInProgress}
        canSubmit={hasUpdatePermission}
        title="WIP Voucher Preview"
        pdfFileName="WIP Registration Voucher"
        emptyMessage="No voucher was generated for this update."
        confirmLabel="Confirm"
      />
    </>
  );
};

export default WIPRegistrationUpdate;
