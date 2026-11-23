// --- third-party packages ---
import React from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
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
  parseDateOnly,
  toDateOrNull,
  toNumber
} from '@purchaseInventory/Utils/documentFormHelpers';

// --- other modules ---
import SectionTitle from '@/common/components/SectionTitle';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonTable from '@accounting/components/common/CommonTable';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';

// --- local ---
import stockAdjustmentCreateSchema from './stockAdjustmentCreateSchema';
import {
  buildStockAdjustmentEmptyValues,
  EMPTY_ITEM,
  getHeaderFields,
  getItemActionIcons,
  getItemHeadings
} from './stockAdjustmentSetup.constants';

/** One component serves create, update and view — the route carries the mode. */
const StockAdjustmentCreateOrModify = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const MODE = location.state?.mode ?? 'create';
  const rowId = location.state?.data?.id;

  const isViewMode = MODE === 'view';
  const isUpdating = MODE === 'update';
  const shouldLoadDetail = (isUpdating || isViewMode) && Boolean(rowId);

  const { MOTHER_MENU, ACTIVE_MENU, CREATE, UPDATE, VIEW } =
    BREADCRUMB_TEXT.stockAdjustment;

  const { data: detailRes } = useGET(
    `${API.GET_STOCK_ADJUSTMENT}/${rowId}`,
    null,
    shouldLoadDetail
  );

  const INFO = detailRes?.data ?? {};

  const { data: warehouseRes } = useGET(API.DROPDOWN_WAREHOUSE, null, true);
  const { data: productRes } = useGET(API.PRODUCT_DROPDOWN, null, true);
  const { data: adjustmentTypeRes } = useGET(
    API.ADJUSTMENT_TYPE_DROPDOWN_STOCK_ADJUSTMENT,
    null,
    true
  );

  const warehouseOptions = warehouseRes?.data ?? [];
  const productOptions = productRes?.data ?? [];
  const adjustmentTypeOptions = adjustmentTypeRes?.data ?? [];

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(stockAdjustmentCreateSchema),
    defaultValues: buildStockAdjustmentEmptyValues(),
    values: shouldLoadDetail
      ? {
          adjustmentDate: parseDateOnly(INFO?.adjustmentDate),
          reason: INFO?.reason ?? '',
          remarks: INFO?.remarks ?? '',
          items:
            INFO?.items?.length > 0
              ? INFO.items.map((item) => ({
                  id: item?.id ?? null,
                  productId: item?.productId ?? '',
                  warehouseId: item?.warehouseId ?? '',
                  adjustmentType: item?.adjustmentType ?? '',
                  quantity: item?.quantity ?? 1,
                  unitCost: item?.unitCost ?? 0,
                  remarks: item?.remarks ?? ''
                }))
              : [EMPTY_ITEM]
        }
      : undefined
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items'
  });

  // Scoped subscription — only the item rows re-render the running total.
  const watchedItems = useWatch({ control, name: 'items' });

  const getItemValue = (index) =>
    toNumber(watchedItems?.[index]?.quantity) *
    toNumber(watchedItems?.[index]?.unitCost);

  const goBack = () => navigate(-1);

  const onSaveSuccess = (message) => {
    notifySuccess(
      message ||
        (isUpdating
          ? 'Stock Adjustment updated successfully'
          : 'Stock Adjustment created successfully')
    );
    goBack();
  };

  const onInvalid = () => {};

  const onSaveError = (error) => {
    notifyError(
      error?.response?.data?.message ||
        (isUpdating
          ? 'Failed to update Stock Adjustment'
          : 'Failed to create Stock Adjustment')
    );
  };

  const { mutate: addStockAdjustment, isLoading: addInProgress } = usePost(
    API.ADD_STOCK_ADJUSTMENT,
    onSaveSuccess,
    onSaveError
  );

  const { mutate: updateStockAdjustment, isLoading: updateInProgress } =
    usePut(API.UPDATE_STOCK_ADJUSTMENT, onSaveSuccess, false, {
      onError: onSaveError
    });

  const saveInProgress = addInProgress || updateInProgress;

  /**
   * POST StockAdjustment/Post/{id} — the same endpoint the list page's Post
   * action icon calls. Only reachable here on the update screen for an
   * existing, still-Draft record.
   */
  const { run: postStockAdjustment, isLoading: postInProgress } =
    useDocumentWorkflowAction({
      endpoint: API.POST_STOCK_ADJUSTMENT,
      actionLabel: 'Post',
      pastTenseLabel: 'posted',
      documentLabel: 'Stock Adjustment',
      // The status shown on this screen is stale now, so go back to the list.
      onSuccess: goBack
    });

  const handlePost = () =>
    postStockAdjustment({ id: rowId, documentNo: INFO?.referenceNo });

  const canPost =
    isUpdating && Boolean(rowId) && isDraftDocument(INFO?.statusName);

  const onSubmit = (data) => {
    const payload = {
      adjustmentDate: toDateOrNull(data.adjustmentDate),
      reason: emptyToNull(data.reason?.trim()),
      remarks: emptyToNull(data.remarks?.trim()),
      items: (data.items ?? []).map((item) => ({
        ...(isUpdating ? { id: item?.id ?? null } : {}),
        productId: emptyToNull(item?.productId),
        warehouseId: emptyToNull(item?.warehouseId),
        adjustmentType: toNumber(item?.adjustmentType),
        quantity: toNumber(item?.quantity),
        unitCost: toNumber(item?.unitCost),
        remarks: emptyToNull(item?.remarks)
      })),
      ...(isUpdating ? { id: rowId } : {})
    };

    if (isUpdating) updateStockAdjustment(payload);
    else addStockAdjustment(payload);
  };

  const headerFields = getHeaderFields();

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

  const getRowIndex = (row) => fields.findIndex((field) => field.id === row.id);

  const itemHeadings = getItemHeadings({
    control,
    errors,
    productOptions,
    warehouseOptions,
    adjustmentTypeOptions,
    getRowIndex,
    getItemValue,
    watchedItems,
    disabled: isViewMode
  });

  const itemActionIcons = isViewMode
    ? []
    : getItemActionIcons({ append, remove, getRowIndex, fields });

  let pageTitle = 'Stock Adjustment / New';
  let breadcrumbSubMenu = CREATE;
  if (isViewMode) {
    pageTitle = 'Stock Adjustment / Details';
    breadcrumbSubMenu = VIEW;
  } else if (isUpdating) {
    pageTitle = 'Stock Adjustment / Update';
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
              <form onSubmit={handleSubmit(onSubmit, onInvalid)}>
                <SectionTitle>Adjustment Information</SectionTitle>
                <div className="row g-3 mb-4">
                  {headerFields.map(renderField)}
                </div>

                <SectionTitle>Items</SectionTitle>
                <CommonTable
                  headings={itemHeadings}
                  data={fields}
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
                    {canPost && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={handlePost}
                      disabled={postInProgress || saveInProgress}>
                      Post
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline-danger"
                    onClick={
                      isViewMode
                        ? goBack
                        : () => reset(buildStockAdjustmentEmptyValues())
                    }
                    disabled={saveInProgress}>
                    {isViewMode ? 'Close' : 'Clear'}
                  </Button>

                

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

export default StockAdjustmentCreateOrModify;
