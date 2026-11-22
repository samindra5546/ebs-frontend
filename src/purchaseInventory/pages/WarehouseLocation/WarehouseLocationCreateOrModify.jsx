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
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';

// --- local ---
import warehouseLocationManagementAddSchema from './warehouseLocationManagementAddSchema';
import {
  EMPTY_VALUES,
  FIELD_COL,
  getWarehouseLocationInfoFields
} from './warehouseLocationSetup.constants';

const WarehouseLocationCreateOrModify = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const MODE = location.state?.mode ?? 'create';
  const RECORD = location.state?.data ?? {};

  const isViewMode = MODE === 'view';
  const isUpdating = MODE === 'update' || MODE === 'view';

  const { MOTHER_MENU, ACTIVE_MENU, CREATE, UPDATE, VIEW } =
    BREADCRUMB_TEXT.warehouseLocationManagement;

  const { data: warehouseRes } = useGET(API.DROPDOWN_WAREHOUSE, null, true);
  const { data: uomRes } = useGET(API.DROPDOWN_UOM, null, true);
  const { data: statusRes } = useGET(
    API.STATUS_DROPDOWN_WAREHOUSE_LOCATION,
    null,
    true
  );

  const warehouseOptions = warehouseRes?.data ?? [];
  const uomOptions = uomRes?.data ?? [];
  const statusOptions = statusRes?.data ?? [];

  const { data: warehouseLocationDetailRes } = useLazyGet(
    `${API.GET_WAREHOUSE_LOCATION}/${RECORD?.id}`,
    isUpdating ? RECORD?.id : undefined
  );
  const warehouseLocationDetail = warehouseLocationDetailRes?.data ?? {};

  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(warehouseLocationManagementAddSchema),
    defaultValues: EMPTY_VALUES,
    values: isUpdating
      ? {
          warehouseId: warehouseLocationDetail?.warehouseId ?? '',
          code: warehouseLocationDetail?.code ?? '',
          name: warehouseLocationDetail?.name ?? '',
          zone: warehouseLocationDetail?.zone ?? '',
          aisle: warehouseLocationDetail?.aisle ?? '',
          rack: warehouseLocationDetail?.rack ?? '',
          shelf: warehouseLocationDetail?.shelf ?? '',
          bin: warehouseLocationDetail?.bin ?? '',
          capacity: warehouseLocationDetail?.capacity ?? '',
          capacityUomId: warehouseLocationDetail?.capacityUomId ?? '',
          status: warehouseLocationDetail?.status ?? '',
          remarks: warehouseLocationDetail?.remarks ?? ''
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
          ? 'Warehouse location updated successfully'
          : 'Warehouse location created successfully')
    );
    goBack();
  };

  const onError = (error) => {
    notifyError(
      error?.response?.data?.message ||
        (MODE === 'update'
          ? 'Failed to update warehouse location'
          : 'Failed to create warehouse location')
    );
  };

  const { mutate: addWarehouseLocation, isLoading: addInProgress } = usePost(
    API.ADD_WAREHOUSE_LOCATION,
    onSuccess,
    onError
  );

  const { mutate: updateWarehouseLocation, isLoading: updateInProgress } =
    usePut(API.UPDATE_WAREHOUSE_LOCATION, onSuccess, false, { onError });

  const inProgress = addInProgress || updateInProgress;

  const onSubmit = (formData) => {
    const payload = {
      warehouseId: formData.warehouseId,
      code: formData.code?.trim(),
      name: formData.name?.trim(),
      zone: formData.zone?.trim() ?? '',
      aisle: formData.aisle?.trim() ?? '',
      rack: formData.rack?.trim() ?? '',
      shelf: formData.shelf?.trim() ?? '',
      bin: formData.bin?.trim() ?? '',
      capacity: Number(formData.capacity) || 0,
      capacityUomId: formData.capacityUomId || null,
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
      updateWarehouseLocation({ id: RECORD?.id, ...payload });
    } else {
      addWarehouseLocation(payload);
    }
  };

  const warehouseLocationInfoFields = getWarehouseLocationInfoFields({
    warehouseOptions,
    uomOptions,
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

  let pageTitle = 'Add New Warehouse Location';
  let breadcrumbSubMenu = CREATE;
  if (isViewMode) {
    pageTitle = 'Warehouse Location Details';
    breadcrumbSubMenu = VIEW;
  } else if (MODE === 'update') {
    pageTitle = 'Update Warehouse Location';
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
                  <SectionTitle>Warehouse Location Information</SectionTitle>
                  <div className="row g-3 mb-3">
                    {warehouseLocationInfoFields.map(renderField)}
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

export default WarehouseLocationCreateOrModify;
