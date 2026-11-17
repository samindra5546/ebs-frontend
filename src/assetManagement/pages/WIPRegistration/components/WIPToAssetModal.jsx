// --- third-party packages ---
import React, { useEffect, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import usePost from '@assetManagement/hooks/use-post.hook';
import formatAmountInput from '@assetManagement/Utils/formatAmountInput';

// --- other modules ---
import { useUserContext } from '@/context/UserProvider';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import { notifySuccess } from '@accounting/utils/customToast';
import useLoadingToast from '@accounting/utils/useLoadingToast';

// --- local ---
import { toIsoOrNull } from '../../AssetDisposal/AssetDisposal.config';
import AssetDisposalVoucherPreviewModal from '../../AssetDisposal/components/AssetDisposalVoucherPreviewModal';
import {
  formatAmount,
  normalizeWipVoucher,
  toAmount
} from '../WIPRegistration.config';
import { wipToAssetSchema } from '../wipRegistrationSchema';

const buildDefaultValues = (info) => {
  const today = new Date();
  return {
    assetName: info?.wipName ?? '',
    totalAssetUnit: '1',
    usefulLife: '',
    salvageValue: '',
    dateOfAcquisition: today,
    depreciationStartDate: today
  };
};

const WIPToAssetModal = ({ show, onClose, onSuccess, info = {} }) => {
  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(wipToAssetSchema),
    defaultValues: buildDefaultValues(info)
  });

  const { userData } = useUserContext();
  const [showPreview, setShowPreview] = useState(false);
  const [previewVoucher, setPreviewVoucher] = useState(null);
  const [pendingPayload, setPendingPayload] = useState(null);

  useEffect(() => {
    if (show) {
      reset(buildDefaultValues(info));
      setShowPreview(false);
      setPreviewVoucher(null);
      setPendingPayload(null);
    }
  }, [show]);

  const { mutate: previewAsset, isLoading: previewLoading } = usePost(
    API.ASSET_REGISTRATION_WIP_TO_ASSET_PREVIEW,
    (_message, data) => {
      setPreviewVoucher(normalizeWipVoucher(data));
      setShowPreview(true);
    }
  );

  const handleSuccess = (message) => {
    notifySuccess(message || 'WIP registered as asset successfully');
    onSuccess?.();
  };

  const { mutate: registerAsset, isLoading } = usePost(
    API.ASSET_REGISTRATION_WIP_TO_ASSET,
    handleSuccess
  );

  useLoadingToast(isLoading, 'Registering asset...');
  useLoadingToast(previewLoading, 'Preparing preview...');

  // The same payload feeds the preview and the final registration.
  const onSubmit = (data) => {
    const payload = {
      wipRegistrationId: info?.id,
      assetName: data.assetName.trim(),
      totalAssetUnit: Number(data.totalAssetUnit),
      usefulLife: Number(data.usefulLife),
      salvageValue: toAmount(data.salvageValue),
      dateOfAcquisition: toIsoOrNull(data.dateOfAcquisition),
      depreciationStartDate: toIsoOrNull(data.depreciationStartDate)
    };
    setPendingPayload(payload);
    previewAsset(payload);
  };

  const fields = [
    {
      label: 'Asset Name',
      name: 'assetName',
      type: 'text',
      placeholder: 'Enter Asset Name',
      required: true
    },
    {
      label: 'Number of Asset',
      name: 'totalAssetUnit',
      type: 'number',
      placeholder: 'Enter Number of Asset',
      required: true
    },
    {
      label: 'Useful Life',
      name: 'usefulLife',
      type: 'number',
      placeholder: 'Enter Useful Life',
      required: true
    },
    {
      label: 'Salvage Value / Per Asset',
      name: 'salvageValue',
      type: 'text',
      placeholder: '0.00',
      style: { textAlign: 'right' },
      onChangeCustom: formatAmountInput,
      required: true
    },
    {
      label: 'Date of Acquisition',
      name: 'dateOfAcquisition',
      type: 'datePicker',
      required: true
    },
    {
      label: 'Depreciation Start Date',
      name: 'depreciationStartDate',
      type: 'datePicker',
      min: watch('dateOfAcquisition') || null,
      required: true
    }
  ];

  return (
    <>
      <CommonModal
        show={show && !showPreview}
        onClose={isLoading || previewLoading ? undefined : onClose}
        size="lg"
        showCloseButton
        title="Register as Asset">
        <div
          className="rounded border p-3 mb-3 d-flex flex-wrap justify-content-between align-items-center gap-3"
          style={{ background: 'var(--table-row-muted-bg)' }}>
          <div className="fw-semibold">{info?.wipaCode || '-'}</div>
          <div className="text-end">
            <div className="text-muted small">Total Cost</div>
            <div className="fw-bold">{formatAmount(info?.totalCost)}</div>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row">
            {fields.map((field) => (
              <div className="col-md-6" key={field.name}>
                <CommonInputFields
                  control={control}
                  errors={errors}
                  floatingLabel
                  {...field}
                />
              </div>
            ))}
          </div>

          <div className="d-flex justify-content-end gap-2 mt-3">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={previewLoading}>
              Cancel
            </Button>
            <Button type="submit" variant="success" disabled={previewLoading}>
              Preview
            </Button>
          </div>
        </form>
      </CommonModal>

      <AssetDisposalVoucherPreviewModal
        show={show && showPreview}
        onClose={() => setShowPreview(false)}
        voucher={previewVoucher}
        userName={userData?.userName ?? ''}
        onConfirm={() => registerAsset(pendingPayload)}
        inProgress={isLoading}
        title="Asset Registration Voucher Preview"
        pdfFileName="Asset Registration Voucher"
        emptyMessage="No voucher was generated for this asset registration."
        confirmLabel="Register Asset"
      />
    </>
  );
};

export default WIPToAssetModal;
