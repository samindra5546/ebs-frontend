// --- third-party packages ---
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation } from '@tanstack/react-query';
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
import QuotationAttachmentList from '@purchaseInventory/pages/Quotation/QuotationAttachmentList';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';
import {
  emptyToNull,
  findOptionName,
  parseDateOnly,
  toDateOrNull,
  toNumber
} from '@purchaseInventory/Utils/documentFormHelpers';
import purchaseInventoryAxiosInstance from '@purchaseInventory/Utils/purchaseInventoryAxiosInstance';

// --- other modules ---
import RichTextEditorController from '@/common/components/FormComponents/RichTextEditorController';
import SectionTitle from '@/common/components/SectionTitle';
import { useUserContext } from '@/context/UserProvider';
import sanitizeRichText from '@/shared/utils/sanitizeRichText';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonTable from '@accounting/components/common/CommonTable';
import useAccountingGET from '@accounting/hooks/use-get.hook';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import CustomAttachment from '@requisition/components/custom/CustomAttachment';

// --- local ---
import stockIssueCreateSchema from './stockIssueCreateSchema';
import { toStockIssueFormData } from './stockIssueFormData';
import {
  EMPTY_ITEM,
  EMPTY_VALUES,
  getHeaderFields,
  getItemActionIcons,
  getItemHeadings
} from './stockIssueSetup.constants';

/** One component serves create, update and view — the route carries the mode. */
const StockIssueCreateOrModify = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const MODE = location.state?.mode ?? 'create';
  const rowId = location.state?.data?.id;
  const { userData } = useUserContext();

  const isViewMode = MODE === 'view';
  const isUpdating = MODE === 'update';
  const shouldLoadDetail = (isUpdating || isViewMode) && Boolean(rowId);

  const { MOTHER_MENU, ACTIVE_MENU, CREATE, UPDATE, VIEW } =
    BREADCRUMB_TEXT.stockIssue;

  const { data: detailRes } = useGET(
    `${API.GET_STOCK_ISSUE}/${rowId}`,
    null,
    shouldLoadDetail
  );

  const INFO = detailRes?.data ?? {};

  const { data: departmentRes } = useAccountingGET(
    ACCOUNTING_API.DEPARTMENT_INFO_DROPDOWN,
    null,
    true
  );
  const { data: warehouseRes } = useGET(API.DROPDOWN_WAREHOUSE, null, true);
  const { data: productRes } = useGET(API.PRODUCT_DROPDOWN, null, true);
  const { data: requisitionRes } = useGET(
    API.MR_DROPDOWN_STOCK_ISSUE,
    null,
    true
  );
  // WarehouseLocation/Dropdown is deprecated — locations come from here now.
  const { data: warehouseLocationRes } = useGET(
    API.DROPDOWN_PLACE_OF_DELIVERY,
    null,
    true
  );

  const departmentOptions = departmentRes?.data ?? [];
  const warehouseOptions = warehouseRes?.data ?? [];
  const productOptions = productRes?.data ?? [];
  const requisitionOptions = requisitionRes?.data ?? [];
  const warehouseLocationOptions = warehouseLocationRes?.data ?? [];

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(stockIssueCreateSchema),
    defaultValues: { ...EMPTY_VALUES, issuedByName: userData?.userName ?? '' },
    values: shouldLoadDetail
      ? {
          issueDate: parseDateOnly(INFO?.issueDate),
          againstMrId: INFO?.againstMrId ?? '',
          fromWarehouseId: INFO?.fromWarehouseId ?? '',
          toDepartmentId: INFO?.toDepartmentId ?? '',
          issuedByName: INFO?.issuedBy ?? '',
          receivedById: INFO?.receivedById ?? '',
          aircraftReg: INFO?.aircraftReg ?? '',
          workOrderNo: INFO?.workOrderNo ?? '',
          remarks: INFO?.remarks ?? '',
          notes: INFO?.notes ?? '',
          items:
            INFO?.items?.length > 0
              ? INFO.items.map((item) => ({
                  id: item?.id ?? null,
                  productId: item?.productId ?? '',
                  productLabel: item?.productName ?? item?.description ?? '',
                  itemCode: item?.itemCode ?? '',
                  description: item?.description ?? '',
                  uomId: item?.uomId ?? '',
                  uomName: item?.uomName ?? '',
                  requestedQty: item?.requestedQty ?? 0,
                  availableQty: item?.availableQty ?? '',
                  // Stock Issue mode answers with `issueQty`, MR mode with `issuedQty`.
                  issuedQty: item?.issueQty ?? item?.issuedQty ?? 0,
                  batchSerial: item?.batchSerial ?? '',
                  warehouseLocationId: item?.warehouseLocationId ?? '',
                  mrItemId: item?.mrItemId ?? null
                }))
              : [EMPTY_ITEM]
        }
      : undefined
  });

  const selectedDepartmentId = useWatch({ control, name: 'toDepartmentId' });

  // Received By lists only the employees of the selected To Department.
  const { data: employeeRes } = useAccountingGET(
    `${ACCOUNTING_API.EMPLOYEE_DD_BY_DEPARTMENT}?departmentId=${selectedDepartmentId}`,
    null,
    Boolean(selectedDepartmentId)
  );
  const employeeOptions = useMemo(
    () =>
      (employeeRes?.data ?? []).map((employee) => {
        const name = employee?.employeeName ?? employee?.name ?? '';
        const code = employee?.employeeCode ?? employee?.code ?? '';
        return {
          ...employee,
          employeeId: employee?.employeeId ?? employee?.id ?? '',
          displayLabel: [name, code].filter(Boolean).join(' · ')
        };
      }),
    [employeeRes]
  );
  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: 'items'
  });

  /**
   * PrefillFromMr returns the MR's header ids plus its lines. Quantities arrive
   * as strings, so they are coerced; `availableQty` is kept as-is since it is a
   * display-only column and never submitted.
   *
   * Issued Qty is deliberately NOT seeded from `requestedQty` — what actually
   * leaves the store is the point of the document and has to be entered. Same
   * rule as GRN's received/accepted quantities.
   */
  const applyMrPrefill = (prefill) => {
    if (prefill?.fromWarehouseId) {
      setValue('fromWarehouseId', prefill.fromWarehouseId, {
        shouldValidate: true
      });
    }
    if (prefill?.toDepartmentId) {
      setValue('toDepartmentId', prefill.toDepartmentId);
    }

    if (!prefill?.items?.length) return;

    // `replace`, not `setValue('items', …)` — only the field-array API
    // regenerates the row keys that `getRowIndex` matches on.
    replace(
      prefill.items.map((item) => ({
        ...EMPTY_ITEM,
        productId: item?.productId ?? '',
        productLabel: item?.productName ?? item?.description ?? '',
        itemCode: item?.itemCode ?? '',
        description: item?.description ?? '',
        uomId: item?.uomId ?? '',
        uomName: item?.uomName ?? '',
        requestedQty: toNumber(item?.requestedQty),
        availableQty: item?.availableQty ?? '',
        issuedQty: 1,
        mrItemId: item?.mrItemId ?? null
      }))
    );
  };

  const { mutate: prefillFromMr, isLoading: prefillInProgress } = useMutation(
    (mrId) =>
      purchaseInventoryAxiosInstance.get(
        `${API.PREFILL_FROM_MR_STOCK_ISSUE}/${mrId}`
      ),
    {
      onSuccess: (response) => applyMrPrefill(response?.data?.data),
      onError: (error) =>
        notifyError(
          error?.response?.data?.message || 'Failed to load items from the MR'
        )
    }
  );

  // Only pull lines for a fresh issue — on edit the saved rows are the truth,
  // and refetching would discard issued quantities already keyed in.
  const handleMrChange = (option) => {
    if (option?.id && !isUpdating) prefillFromMr(option.id);
  };

  const goBack = () => navigate(-1);

  const onSaveSuccess = (message) => {
    notifySuccess(
      message ||
        (isUpdating
          ? 'Stock Issue updated successfully'
          : 'Stock Issue created successfully')
    );
    goBack();
  };

  const onSaveError = (error) => {
    notifyError(
      error?.response?.data?.message ||
        (isUpdating
          ? 'Failed to update Stock Issue'
          : 'Failed to create Stock Issue')
    );
  };

  const { mutate: addStockIssue, isLoading: addInProgress } = usePost(
    API.ADD_STOCK_ISSUE,
    onSaveSuccess,
    onSaveError,
    true
  );

  const { mutate: updateStockIssue, isLoading: updateInProgress } = usePut(
    API.UPDATE_STOCK_ISSUE,
    onSaveSuccess,
    // StockIssue/Update is JSON-only on the backend (Add is multipart), so a
    // file picked while updating cannot be sent.
    false,
    { onError: onSaveError }
  );

  const saveInProgress = addInProgress || updateInProgress;

  const { run: issueStockIssue, isLoading: issueInProgress } =
    useDocumentWorkflowAction({
      endpoint: API.ISSUE_STOCK_ISSUE,
      actionLabel: 'Issue',
      pastTenseLabel: 'issued',
      documentLabel: 'Stock Issue',
      // Status is now stale on this screen, so return to the refreshed list.
      onSuccess: goBack
    });

  const handleIssueStock = () =>
    issueStockIssue({ id: rowId, documentNo: INFO?.stockIssueNo });

  const findEmployeeName = (id) =>
    id
      ? (employeeOptions.find((employee) => employee?.employeeId === id)
          ?.displayLabel ?? null)
      : null;

  const onSubmit = (data) => {
    const payload = {
      // `stockIssueNo` is not sent: Stock Issue mode always generates it.
      issueDate: toDateOrNull(data.issueDate),
      againstMrId: emptyToNull(data.againstMrId),
      fromWarehouseId: emptyToNull(data.fromWarehouseId),
      toDepartmentId: emptyToNull(data.toDepartmentId),
      // Denormalised on the payload — resolved from the selected option.
      // toDepartmentName: findOptionName(departmentOptions, data.toDepartmentId),
      // Issued By is always the logged-in user on create; an update keeps
      // whoever the record was issued by.
      issuedById: isUpdating ? emptyToNull(INFO?.issuedById) : userData?.id,
      issuedBy: isUpdating ? (INFO?.issuedBy ?? null) : userData?.userName,
      receivedById: emptyToNull(data.receivedById),
      receivedBy: findEmployeeName(data.receivedById),
      aircraftReg: emptyToNull(data.aircraftReg?.trim()),
      workOrderNo: emptyToNull(data.workOrderNo?.trim()),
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
        // Stock Issue mode (no AgainstMrId) takes `IssueQty`; Material
        // Requisition mode still takes `IssuedQty`.
        ...(data.againstMrId
          ? { issuedQty: toNumber(item?.issuedQty) }
          : { issueQty: toNumber(item?.issuedQty) }),
        batchSerial: emptyToNull(item?.batchSerial),
        warehouseLocationId: emptyToNull(item?.warehouseLocationId),
        mrItemId: emptyToNull(item?.mrItemId)
      })),
      ...(isUpdating ? { id: rowId } : {})
    };

    const formData = toStockIssueFormData(payload, data?.files);
    if (isUpdating) updateStockIssue(payload);
    else addStockIssue(formData);
  };

  const headerFields = getHeaderFields({
    warehouseOptions,
    departmentOptions,
    requisitionOptions,
    employeeOptions,
    isEmployeeDisabled: !selectedDepartmentId,
    onDepartmentChange: () => setValue('receivedById', ''),
    onMrChange: handleMrChange
  });

  const renderField = ({ fullWidth, ...field }) => {
    // Both props are needed: text inputs and the stepper gate on `disabled`,
    // but AccReactSelectInputController and AccDatePickerController gate on
    // `readOnly` and ignore `disabled` entirely.
    const isFieldLocked = Boolean(field.disabled) || isViewMode;

    return (
      <div
        className={
          fullWidth ? 'col-lg-12' : 'col-12 col-md-6 col-lg-4 col-xl-3'
        }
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

  // The user info can arrive after the form mounts; keep the shown name current
  // on create (edit/view fill it from the saved record).
  useEffect(() => {
    if (!shouldLoadDetail && userData?.userName)
      setValue('issuedByName', userData.userName);
  }, [shouldLoadDetail, userData?.userName, setValue]);

  const getRowIndex = (row) => fields.findIndex((field) => field.id === row.id);

  const itemHeadings = getItemHeadings({
    control,
    errors,
    productOptions,
    warehouseLocationOptions,
    getRowIndex,
    setValue,
    disabled: isViewMode
  });

  const itemActionIcons = isViewMode
    ? []
    : getItemActionIcons({ append, remove, getRowIndex, fields });

  let pageTitle = 'Stock Issue / New';
  let breadcrumbSubMenu = CREATE;
  if (isViewMode) {
    pageTitle = 'Stock Issue / View';
    breadcrumbSubMenu = VIEW;
  } else if (isUpdating) {
    pageTitle = 'Stock Issue / Update';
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
                <SectionTitle>Issue Information</SectionTitle>
                <div className="row g-3 mb-4">
                  {headerFields
                    .filter((field) => field.name !== 'remarks')
                    .map(renderField)}
                </div>

                <SectionTitle>Items</SectionTitle>
                <CommonTable
                  headings={itemHeadings}
                  data={fields}
                  isLoading={prefillInProgress}
                  actionIcons={itemActionIcons}
                  page={0}
                  size={0}
                  disablePagination
                  hasScrollAnimation={false}
                />

                {typeof errors?.items?.message === 'string' && (
                  <p className="text-danger mt-2">{errors.items.message}</p>
                )}

                {/* Remarks (rich-text editor, like Details on requisition
                    creation) and Attachment share one row. */}
                <div className="row g-3 mt-2 mb-3">
                  <div
                    className="col-12 col-lg-6"
                    style={{ isolation: 'isolate' }}>
                    <label className="col-form-label fw-semibold">
                      Remarks
                    </label>
                    {isViewMode ? (
                      // View mode just shows the stored remarks, no editor.
                      // Sanitised like the requisition view's Details.
                      <div
                        dangerouslySetInnerHTML={{
                          __html: sanitizeRichText(INFO?.remarks ?? '')
                        }}
                      />
                    ) : (
                      <RichTextEditorController
                        control={control}
                        name="remarks"
                      />
                    )}
                  </div>
                  <div className="col-12 col-lg-6">
                    <label className="col-form-label fw-semibold">
                      Attachment
                    </label>
                    <div>
                      {(isViewMode || isUpdating) &&
                        INFO?.attachments?.length > 0 && (
                          <QuotationAttachmentList
                            attachments={INFO.attachments}
                            downloadEndpoint={
                              API.DOWNLOAD_STOCK_ISSUE_ATTACHMENT
                            }
                            nameOnly
                          />
                        )}
                      {!isViewMode && (
                        <CustomAttachment
                          control={control}
                          multiple
                          lengthInfo="(Width: 250px X Height: 250px)"
                          aspectRatioInfo="100/100"
                          registerName="files"
                          customStyle={{ width: '100%' }}
                        />
                      )}
                    </div>
                  </div>
                </div>

                <div className="d-flex justify-content-end gap-3 mt-4 pt-3 border-top">
                  <Button
                    type="button"
                    variant="outline-danger"
                    onClick={isViewMode ? goBack : () => reset()}
                    disabled={saveInProgress}>
                    {isViewMode ? 'Close' : 'Clear'}
                  </Button>

                  {isViewMode && isDraftDocument(INFO?.statusName) && (
                    <Button
                      type="button"
                      variant="info"
                      onClick={handleIssueStock}
                      disabled={issueInProgress}>
                      Issue
                    </Button>
                  )}

                  {!isViewMode && (
                    <Button
                      type="submit"
                      variant="success"
                      // Rows are mid-replacement while the MR prefill is in flight.
                      disabled={saveInProgress || prefillInProgress}>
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

export default StockIssueCreateOrModify;
