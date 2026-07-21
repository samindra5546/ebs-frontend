import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';

import CommonInputFields from '../../../accounting/components/common/CommonInputFields';
import CommonModal from '../../../accounting/components/common/CommonModal';
// import MultiVoucherAttachment from '../../../accounting/components/GLmodule/Helpers365/MultiVoucherAttachment';
// import useGET from '../../../accounting/hooks/use-get.hook';
import useLazyGet from '../../../accounting/hooks/use-lazy-get.hook';
import usePost from '../../../accounting/hooks/use-post.hook';
import usePut from '../../../accounting/hooks/use-put.hook';
import {
  notifyError,
  notifySuccess
} from '../../../accounting/utils/customToast';
// import { API as ACCOUNTING_API } from '../../../accounting/api/endpoints';

import { API } from '../../api/purchaseInventoryEndPoints';
import SectionTitle from './SectionTitle';
import warehouseManagementAddSchema from './warehouseManagementAddSchema';
import {
  EMPTY_VALUES,
  FIELD_COL,
  getWarehouseInfoFields
} from './warehouseSetup.constants';

const WarehouseFormModal = ({
  show,
  mode,
  record,
  branchOptions,
  warehouseTypeOptions,
  statusOptions,
  onClose,
  onSaved
}) => {
  const isViewMode = mode === 'view';
  const isUpdating = mode === 'update' || mode === 'view';

  const { data: warehouseDetailRes } = useLazyGet(
    `${API.GET_WAREHOUSE}/${record?.id}`,
    isUpdating ? record?.id : undefined
  );
  const warehouseDetail = warehouseDetailRes?.data ?? {};

  // const { data: { data: glCodeList = [] } = {} } = useGET(
  //   `${ACCOUNTING_API.GlCode}?getAll=true`,
  //   null,
  //   show
  // );

  // const glCodeOptions = glCodeList.map((item) => ({
  //   id: item?.id,
  //   name: `${item?.accName} (${item?.accountNo})`
  // }));

  const {
    control,
    handleSubmit,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(warehouseManagementAddSchema),
    defaultValues: EMPTY_VALUES,
    values: isUpdating
      ? {
          code: warehouseDetail?.code ?? '',
          name: warehouseDetail?.name ?? '',
          warehouseType: warehouseDetail?.warehouseType ?? '',
          branchId: warehouseDetail?.branchId ?? '',
          inCharge: warehouseDetail?.inCharge ?? '',
          phone: warehouseDetail?.phone ?? '',
          address: warehouseDetail?.address ?? '',
          status: warehouseDetail?.status ?? '',
          remarks: warehouseDetail?.remarks ?? ''
        }
      : EMPTY_VALUES
  });

  const onSuccess = (message) => {
    notifySuccess(
      message ||
        (mode === 'update'
          ? 'Warehouse updated successfully'
          : 'Warehouse created successfully')
    );
    onSaved?.();
  };

  const onError = (error) => {
    notifyError(
      error?.response?.data?.message ||
        (mode === 'update'
          ? 'Failed to update warehouse'
          : 'Failed to create warehouse')
    );
  };

  const { mutate: addWarehouse, isLoading: addInProgress } = usePost(
    API.ADD_WAREHOUSE,
    onSuccess,
    onError
  );

  const { mutate: updateWarehouse, isLoading: updateInProgress } = usePut(
    API.UPDATE_WAREHOUSE,
    onSuccess,
    false,
    { onError }
  );

  const inProgress = addInProgress || updateInProgress;

  const onSubmit = (formData) => {
    const selectedBranch = branchOptions.find(
      (branch) => branch?.id === formData.branchId
    );

    const payload = {
      code: formData.code?.trim(),
      name: formData.name?.trim(),
      warehouseType: Number(formData.warehouseType),
      branchId: formData.branchId,
      branchName: selectedBranch?.name ?? '',
      inCharge: formData.inCharge?.trim() ?? '',
      phone: formData.phone?.trim() ?? '',
      address: formData.address?.trim() ?? '',
      status: Number(formData.status),
      remarks: formData.remarks?.trim() ?? ''
    };

    if (mode === 'update') {
      updateWarehouse({ id: record?.id, ...payload });
    } else {
      addWarehouse(payload);
    }
  };

  const warehouseInfoFields = getWarehouseInfoFields({
    branchOptions,
    warehouseTypeOptions,
    statusOptions,
    disabled: isViewMode
  });

  const renderField = (field) => (
    <div className={FIELD_COL} key={field.name}>
      <CommonInputFields
        control={control}
        errors={errors}
        floatingLabel
        noBottomMargin
        {...field}
      />
    </div>
  );

  const modalTitle = isViewMode
    ? 'Warehouse Details'
    : mode === 'update'
      ? 'Update Warehouse'
      : 'Add New Warehouse';

  return (
    <CommonModal
      show={show}
      onClose={onClose}
      size="lg"
      title={modalTitle}
      showCloseButton>
      <form onSubmit={handleSubmit(onSubmit)}>
        <fieldset disabled={isViewMode} className="border-0 p-0 m-0">
          <SectionTitle>Warehouse Information</SectionTitle>
          <div className="row g-3 mb-3">
            {warehouseInfoFields.map(renderField)}

            <div className={FIELD_COL}>
              <CommonInputFields
                control={control}
                errors={errors}
                floatingLabel
                noBottomMargin
                label="Address"
                name="address"
                type="textarea"
                placeholder="Enter Address"
                rows={2}
              />
            </div>
          </div>

          <SectionTitle>Additional Information</SectionTitle>
          <div className="row g-3 mb-3">
            <div className="col-12">
              <CommonInputFields
                control={control}
                errors={errors}
                floatingLabel
                noBottomMargin
                label="Remarks / Notes"
                name="remarks"
                type="textarea"
                placeholder="Enter remarks or notes..."
                rows={2}
              />
            </div>

            {/*
            {!isViewMode && (
              <div className="col-12 col-lg-6">
                <label className="form-label mb-1">Attachments</label>
                <MultiVoucherAttachment
                  control={control}
                  name="attachments"
                  customStyle={{ minHeight: '5.5rem' }}
                />
              </div>
            )} */}
          </div>
        </fieldset>

        <div className="d-flex justify-content-end gap-3 pt-3 border-top">
          {isViewMode ? (
            <Button type="button" variant="outline-secondary" onClick={onClose}>
              Close
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="outline-secondary"
                onClick={onClose}
                disabled={inProgress}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="success"
                disabled={inProgress || !isDirty}>
                {mode === 'update' ? 'Update' : 'Save'}
              </Button>
            </>
          )}
        </div>
      </form>
    </CommonModal>
  );
};

export default WarehouseFormModal;

