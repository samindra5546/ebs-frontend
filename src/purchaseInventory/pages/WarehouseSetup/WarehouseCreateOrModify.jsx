// --- third-party packages ---
import React, { useEffect } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useGET from '@purchaseInventory/hooks/use-get.hook';
import useLazyGet from '@purchaseInventory/hooks/use-lazy-get.hook';
import usePost from '@purchaseInventory/hooks/use-post.hook';
import usePut from '@purchaseInventory/hooks/use-put.hook';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';

// --- other modules ---
import SectionTitle from '@/common/components/SectionTitle';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import useAccountingGET from '@accounting/hooks/use-get.hook';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';

// --- local ---
import warehouseManagementAddSchema from './warehouseManagementAddSchema';
import {
  EMPTY_VALUES,
  FIELD_COL,
  getWarehouseInfoFields
} from './warehouseSetup.constants';

const WarehouseCreateOrModify = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const MODE = location.state?.mode ?? 'create';
  const RECORD = location.state?.data ?? {};

  const isViewMode = MODE === 'view';
  const isUpdating = MODE === 'update' || MODE === 'view';

  const { MOTHER_MENU, ACTIVE_MENU, CREATE, UPDATE, VIEW } =
    BREADCRUMB_TEXT.warehouseManagement;

  const { data: branchRes } = useAccountingGET(
    ACCOUNTING_API.DropdownForBranch,
    null,
    true
  );
  const { data: warehouseTypeRes } = useGET(
    API.TYPE_DROPDOWN_WAREHOUSE,
    null,
    true
  );
  const { data: statusRes } = useGET(API.STATUS_DROPDOWN_WAREHOUSE, null, true);

  const branchOptions = branchRes?.data ?? [];
  const warehouseTypeOptions = warehouseTypeRes?.data ?? [];
  const statusOptions = statusRes?.data ?? [];

  const { data: warehouseDetailRes } = useLazyGet(
    `${API.GET_WAREHOUSE}/${RECORD?.id}`,
    isUpdating ? RECORD?.id : undefined
  );
  const warehouseDetail = warehouseDetailRes?.data ?? {};

  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(warehouseManagementAddSchema),
    defaultValues: EMPTY_VALUES,
    values: isUpdating
      ? {
          // `code` is not hydrated - there is no Warehouse Code input to fill,
          // the backend owns that value.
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

  // Default the Status dropdown to "Active" on create - statusOptions load
  // asynchronously, so this can't be baked into EMPTY_VALUES at mount time.
  useEffect(() => {
    if (MODE !== 'create' || !statusOptions?.length) return;
    if (getValues('status') !== '') return;

    const activeOption = statusOptions.find(
      (option) => option?.name?.trim()?.toLowerCase() === 'active'
    );
    if (activeOption) setValue('status', activeOption.value);
  }, [MODE, statusOptions, getValues, setValue]);

  const goBack = () => navigate(-1);

  const onSuccess = (message) => {
    notifySuccess(
      message ||
        (MODE === 'update'
          ? 'Warehouse updated successfully'
          : 'Warehouse created successfully')
    );
    goBack();
  };

  const onError = (error) => {
    notifyError(
      error?.response?.data?.message ||
        (MODE === 'update'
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
      // `code` is omitted entirely - the backend generates the Warehouse Code.
      name: formData.name?.trim(),
      warehouseType: Number(formData.warehouseType),
      branchId: formData.branchId,
      // branchName: selectedBranch?.name ?? '',
      inCharge: formData.inCharge?.trim() ?? '',
      phone: formData.phone?.trim() ?? '',
      address: formData.address?.trim() ?? '',
      // Status is optional now. Number('') is 0, and 0 may well be a real
      // status value from the dropdown - send null for "not chosen" so the
      // backend can't read an unselected field as a deliberate choice.
      status:
        formData.status === '' || formData.status == null
          ? null
          : Number(formData.status),
      remarks: formData.remarks?.trim() ?? ''
    };

    if (MODE === 'update') {
      updateWarehouse({ id: RECORD?.id, ...payload });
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

  let pageTitle = 'Add New Warehouse';
  let breadcrumbSubMenu = CREATE;
  if (isViewMode) {
    pageTitle = 'Warehouse Details';
    breadcrumbSubMenu = VIEW;
  } else if (MODE === 'update') {
    pageTitle = 'Update Warehouse';
    breadcrumbSubMenu = UPDATE;
  }

  return (
    <>
      <AccPageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={ACTIVE_MENU}
        subMenus={[breadcrumbSubMenu]}
        isBack
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">{pageTitle}</h4>
            </div>

            <div className="card-body">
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
                  </div>
                </fieldset>

                <div className="d-flex justify-content-end gap-3 pt-3 border-top">
                  {isViewMode ? (
                    <Button
                      type="button"
                      variant="outline-danger"
                      onClick={goBack}>
                      Close
                    </Button>
                  ) : (
                    <>
                      <Button
                        type="button"
                        variant="outline-danger"
                        onClick={goBack}
                        disabled={inProgress}>
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        variant="success"
                        disabled={inProgress || !isDirty}>
                        {MODE === 'update' ? 'Update' : 'Save'}
                      </Button>
                    </>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default WarehouseCreateOrModify;
