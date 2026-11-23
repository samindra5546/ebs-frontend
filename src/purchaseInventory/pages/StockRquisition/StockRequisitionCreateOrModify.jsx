// --- third-party packages ---
import React from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { useFieldArray, useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useGET from '@purchaseInventory/hooks/use-get.hook';
import usePost from '@purchaseInventory/hooks/use-post.hook';
import usePut from '@purchaseInventory/hooks/use-put.hook';
import useDocumentWorkflowAction, {
  isDraftDocument
} from '@purchaseInventory/hooks/useDocumentWorkflowAction';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';
import {
  emptyToNull,
  findOptionName,
  parseDateOnly,
  toDateOrNull,
  toNumber,
  toNumericId
} from '@purchaseInventory/Utils/documentFormHelpers';

// --- other modules ---
import SectionTitle from '@/common/components/SectionTitle';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonTable from '@accounting/components/common/CommonTable';
import useAccountingGET from '@accounting/hooks/use-get.hook';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';

// --- local ---
import stockRequisitionCreateSchema from './stockRequisitionCreateSchema';
import {
  buildEmptyValues,
  EMPTY_ITEM,
  getHeaderFields,
  getItemActionIcons,
  getItemHeadings
} from './stockRequisitionSetup.constants';

/** One component serves create, update and view — the route carries the mode. */
const StockRequisitionCreateOrModify = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const MODE = location.state?.mode ?? 'create';
  const rowId = location.state?.data?.id;

  const isViewMode = MODE === 'view';
  const isUpdating = MODE === 'update';
  // View mode also hydrates from the record, so it needs the detail fetch too.
  const shouldLoadDetail = (isUpdating || isViewMode) && Boolean(rowId);

  const { MOTHER_MENU, ACTIVE_MENU, CREATE, UPDATE, VIEW } =
    BREADCRUMB_TEXT.stockRequisition;

  const { data: detailRes } = useGET(
    `${API.GET_STOCK_REQUISITION}/${rowId}`,
    null,
    shouldLoadDetail
  );

  const INFO = detailRes?.data ?? {};

  const { data: departmentRes } = useAccountingGET(
    ACCOUNTING_API.GetDropdownForDepartmentSetup,
    null,
    true
  );
  const { data: warehouseRes } = useGET(API.DROPDOWN_WAREHOUSE, null, true);
  const { data: productRes } = useGET(API.PRODUCT_DROPDOWN, null, true);
  const { data: priorityRes } = useGET(
    API.PRIORITY_DROPDOWN_STOCK_REQUISITION,
    null,
    true
  );

  const departmentOptions = departmentRes?.data ?? [];
  const warehouseOptions = warehouseRes?.data ?? [];
  const productOptions = productRes?.data ?? [];
  const priorityOptions = priorityRes?.data ?? [];

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(stockRequisitionCreateSchema),
    defaultValues: buildEmptyValues(),
    values: shouldLoadDetail
      ? {
          mrDate: parseDateOnly(INFO?.mrDate),
          requestedBy: INFO?.requestedBy ?? '',
          departmentId: INFO?.departmentId ?? '',
          issuingWarehouseId: INFO?.issuingWarehouseId ?? '',
          requiredBy: parseDateOnly(INFO?.requiredBy),
          priority: INFO?.priority ?? '',
          purpose: INFO?.purpose ?? '',
          remarks: INFO?.remarks ?? '',
          notes: INFO?.notes ?? '',
          items:
            INFO?.items?.length > 0
              ? INFO.items.map((item) => ({
                  id: item?.id ?? null,
                  productId: item?.productId ?? '',
                  itemCode: item?.itemCode ?? '',
                  description: item?.description ?? '',
                  uomId: item?.uomId ?? '',
                  uomName: item?.uomName ?? '',
                  requestedQty: item?.requestedQty ?? 1,
                  remarks: item?.remarks ?? ''
                }))
              : [EMPTY_ITEM]
        }
      : undefined
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  const goBack = () => navigate(-1);

  const onSaveSuccess = (message) => {
    notifySuccess(
      message ||
        (isUpdating
          ? 'Stock Requisition updated successfully'
          : 'Stock Requisition created successfully')
    );
    goBack();
  };

  const onSaveError = (error) => {
    notifyError(
      error?.response?.data?.message ||
        (isUpdating
          ? 'Failed to update Stock Requisition'
          : 'Failed to create Stock Requisition')
    );
  };

  const { mutate: addStockRequisition, isLoading: addInProgress } = usePost(
    API.ADD_STOCK_REQUISITION,
    onSaveSuccess,
    onSaveError
  );

  const { mutate: updateStockRequisition, isLoading: updateInProgress } =
    usePut(API.UPDATE_STOCK_REQUISITION, onSaveSuccess, false, {
      onError: onSaveError
    });

  const saveInProgress = addInProgress || updateInProgress;

  const { run: submitRequisition, isLoading: submitInProgress } =
    useDocumentWorkflowAction({
      endpoint: API.SUBMIT_STOCK_REQUISITION,
      actionLabel: 'Submit',
      pastTenseLabel: 'submitted',
      documentLabel: 'Stock Requisition',
      // Status is now stale on this screen, so return to the refreshed list.
      onSuccess: goBack
    });

  const handleSubmitRequisition = () =>
    submitRequisition({ id: rowId, documentNo: INFO?.mrNo });

  const onSubmit = (data) => {
    const payload = {
      // Backend-generated: the key stays in the contract, the value is always
      // null — there is no input for it.
      mrNo: null,
      mrDate: toDateOrNull(data.mrDate),
      requestedBy: emptyToNull(data.requestedBy?.trim()),
      departmentId: emptyToNull(data.departmentId),
      // Denormalised on the payload — resolved from the selected option.
      // departmentName: findOptionName(departmentOptions, data.departmentId),
      issuingWarehouseId: emptyToNull(data.issuingWarehouseId),
      requiredBy: toDateOrNull(data.requiredBy),
      priority: toNumericId(data.priority),
      purpose: emptyToNull(data.purpose?.trim()),
      remarks: emptyToNull(data.remarks?.trim()),
      notes: emptyToNull(data.notes?.trim()),
      items: (data.items ?? []).map((item) => ({
        ...(isUpdating ? { id: item?.id ?? null } : {}),
        productId: emptyToNull(item?.productId),
        itemCode: emptyToNull(item?.itemCode),
        description: emptyToNull(item?.description),
        uomId: emptyToNull(item?.uomId),
        // uomName: emptyToNull(item?.uomName),
        requestedQty: toNumber(item?.requestedQty),
        remarks: emptyToNull(item?.remarks)
      })),
      ...(isUpdating ? { id: rowId } : {})
    };

    if (isUpdating) updateStockRequisition(payload);
    else addStockRequisition(payload);
  };

  const headerFields = getHeaderFields({
    departmentOptions,
    warehouseOptions,
    priorityOptions
  });

  const renderField = ({ fullWidth, ...field }) => {
    // Both props are needed: text inputs and the stepper gate on `disabled`,
    // but AccReactSelectInputController and AccDatePickerController gate on
    // `readOnly` and ignore `disabled` entirely.
    const isFieldLocked = Boolean(field.disabled) || isViewMode;

    return (
      <div
        className={fullWidth ? 'col-lg-12' : 'col-12 col-md-6 col-lg-4 col-xl-3'}
        key={field.name}>
        <CommonInputFields
          control={control}
          errors={errors}
          floatingLabel
          {...field}
          disabled={isFieldLocked}
          readOnly={isFieldLocked}
        />
      </div>
    );
  };

  // `fields` carries RHF's own row id; the index is what the field names need.
  const getRowIndex = (row) => fields.findIndex((field) => field.id === row.id);

  const itemHeadings = getItemHeadings({
    control,
    errors,
    productOptions,
    getRowIndex,
    setValue,
    disabled: isViewMode
  });

  const itemActionIcons = isViewMode
    ? []
    : getItemActionIcons({ append, remove, getRowIndex, fields });

  let pageTitle = 'Stock Requisition / New';
  let breadcrumbSubMenu = CREATE;
  if (isViewMode) {
    pageTitle = 'Stock Requisition / Details';
    breadcrumbSubMenu = VIEW;
  } else if (isUpdating) {
    pageTitle = 'Stock Requisition / Update';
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
                <SectionTitle>Requisition Information</SectionTitle>
                <div className="row g-3 mb-4">
                  {headerFields.map(renderField)}
                </div>

                <SectionTitle>Items</SectionTitle>
                <CommonTable
                  headings={itemHeadings}
                  data={fields}
                  isLoading={false}
                  actionIcons={itemActionIcons}
                  page={0}
                  size={0}
                  disablePagination
                  hasScrollAnimation={false}
                />

                {typeof errors?.items?.message === 'string' && (
                  <p className="text-danger mt-2">{errors.items.message}</p>
                )}

                <div className="d-flex justify-content-end gap-3 mt-4 pt-3 border-top">
                  <Button
                    type="button"
                    variant="outline-danger"
                    onClick={
                      isViewMode ? goBack : () => reset(buildEmptyValues())
                    }
                    disabled={saveInProgress}>
                    {isViewMode ? 'Close' : 'Clear'}
                  </Button>

                  {isViewMode && isDraftDocument(INFO?.statusName) && (
                    <Button
                      type="button"
                      variant="info"
                      onClick={handleSubmitRequisition}
                      disabled={submitInProgress}>
                      Submit
                    </Button>
                  )}

                  {!isViewMode && (
                    <Button
                      type="submit"
                      variant="success"
                      disabled={saveInProgress}>
                      {isUpdating ? 'Update' : 'Save'}
                    </Button>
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

export default StockRequisitionCreateOrModify;
