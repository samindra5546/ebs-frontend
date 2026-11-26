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
import useDocumentWorkflowAction, {
  isDraftDocument
} from '@purchaseInventory/hooks/useDocumentWorkflowAction';
import QuotationAttachmentList from '@purchaseInventory/pages/Quotation/QuotationAttachmentList';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';
import {
  emptyToNull,
  parseDateOnly,
  toDateOrNull,
  toNumber
} from '@purchaseInventory/Utils/documentFormHelpers';
import purchaseInventoryAxiosInstance from '@purchaseInventory/Utils/purchaseInventoryAxiosInstance';

// --- other modules ---
import SectionTitle from '@/common/components/SectionTitle';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonTable from '@accounting/components/common/CommonTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import amountFormatter from '@accounting/utils/other-text';
import CustomAttachment from '@requisition/components/custom/CustomAttachment';

// --- local ---
import grnCreateSchema from './grnCreateSchema';
import {
  buildGrnEmptyValues,
  EMPTY_ITEM,
  getHeaderFields,
  getItemActionIcons,
  getItemHeadings
} from './grnSetup.constants';

/** One component serves create, update and view — the route carries the mode. */
const GrnCreateOrModify = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const MODE = location.state?.mode ?? 'create';
  const rowId = location.state?.data?.id;

  const isViewMode = MODE === 'view';
  const isUpdating = MODE === 'update';
  const shouldLoadDetail = (isUpdating || isViewMode) && Boolean(rowId);

  // Post is under Update (0003) on the GRN menu (user, 2026-11-26).
  const { hasUpdatePermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, CREATE, UPDATE, VIEW } =
    BREADCRUMB_TEXT.grn;

  const { data: detailRes } = useGET(
    `${API.GET_GRN}/${rowId}`,
    null,
    shouldLoadDetail
  );

  const INFO = detailRes?.data ?? {};

  // Attachments deleted on this screen. Dropped from the list at once; refetching
  // the record instead would reset whatever has been edited in the form.
  const [deletedAttachmentIds, setDeletedAttachmentIds] = useState([]);
  const visibleAttachments = (INFO?.attachments ?? []).filter(
    (attachment) => !deletedAttachmentIds.includes(attachment?.id)
  );

  const { data: vendorRes } = useGET(API.VENDOR_DROPDOWN_GRN, null, true);
  const { data: warehouseRes } = useGET(API.DROPDOWN_WAREHOUSE, null, true);
  const { data: productRes } = useGET(API.PRODUCT_DROPDOWN, null, true);
  const { data: lpoRes } = useGET(API.LPO_DROPDOWN_GRN, null, true);
  const { data: qaByRes } = useGET(API.QA_BY_DROPDOWN_GRN, null, true);

  const qaByOptions = qaByRes?.data ?? [];
  const vendorOptions = vendorRes?.data ?? [];
  const warehouseOptions = warehouseRes?.data ?? [];
  const productOptions = productRes?.data ?? [];
  const lpoOptions = lpoRes?.data ?? [];

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    getValues,
    trigger,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(grnCreateSchema),
    defaultValues: buildGrnEmptyValues(),
    values: shouldLoadDetail
      ? {
          receiveDate: parseDateOnly(INFO?.receiveDate),
          lpoId: INFO?.lpoId ?? '',
          lpoNo: INFO?.lpoNo ?? '',
          vendorId: INFO?.vendorId ?? '',
          vendorInvoiceNo: INFO?.vendorInvoiceNo ?? '',
          invoiceDate: parseDateOnly(INFO?.invoiceDate),
          challanNo: INFO?.challanNo ?? '',
          receivingWarehouseId: INFO?.receivingWarehouseId ?? '',
          qaById: INFO?.qaById ?? '',
          remarks: INFO?.remarks ?? '',
          notes: INFO?.notes ?? '',
          items:
            (INFO?.details ?? INFO?.items)?.length > 0
              ? (INFO.details ?? INFO.items).map((item) => ({
                  id: item?.id ?? null,
                  productId: item?.productId ?? '',
                  itemCode: item?.itemCode ?? '',
                  description: item?.description ?? '',
                  uomId: item?.uomId ?? '',
                  uomName: item?.uomName ?? '',
                  orderedQty: item?.orderedQty ?? 0,
                  receivedQty: item?.receivedQty ?? 0,
                  acceptedQty: item?.acceptedQty ?? 0,
                  unitRate: item?.unitRate ?? '',
                  batchSerial: item?.batchSerial ?? '',
                  warehouseLocationId: item?.warehouseLocationId ?? '',
                  lpoItemId: item?.lpoItemId ?? null
                }))
              : [EMPTY_ITEM]
        }
      : undefined
  });

  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: 'items'
  });

  // Scoped subscription — only the item rows re-render the running totals.
  const watchedItems = useWatch({ control, name: 'items' });

  /**
   * receivedQty/acceptedQty are cross-validated against each other and
   * against orderedQty (see grnCreateSchema.js's `not-above-ordered`/
   * `not-above-received` tests), but the form's default `mode: 'onSubmit'`
   * only runs that check on Save. Re-trigger just those two fields for a row
   * the moment either value actually changes, so the error clears/appears
   * live instead of waiting for the next submit attempt.
   *
   * Snapshot-diffed rather than a blanket `trigger('items')` on every watch
   * tick — that would also re-validate untouched rows' required fields
   * (Product, etc.) and surface errors for rows the user hasn't touched yet.
   */
  const qtySnapshotRef = useRef(
    (watchedItems ?? []).map((item) => ({
      receivedQty: item?.receivedQty,
      acceptedQty: item?.acceptedQty
    }))
  );

  useEffect(() => {
    const previousQty = qtySnapshotRef.current;
    const currentQty = (watchedItems ?? []).map((item) => ({
      receivedQty: item?.receivedQty,
      acceptedQty: item?.acceptedQty
    }));

    currentQty.forEach((row, index) => {
      const previousRow = previousQty[index];
      if (!previousRow) return;
      if (
        row.receivedQty !== previousRow.receivedQty ||
        row.acceptedQty !== previousRow.acceptedQty
      ) {
        trigger([`items.${index}.receivedQty`, `items.${index}.acceptedQty`]);
      }
    });

    qtySnapshotRef.current = currentQty;
  }, [watchedItems, trigger]);

  /**
   * Bins belong to one warehouse, so the list is scoped to the receiving
   * warehouse rather than fetched globally — `WarehouseLocation/Dropdown/{id}`.
   * Disabled until a warehouse is chosen, so the query never fires with an
   * undefined id.
   */
  const selectedLpoId = useWatch({ control, name: 'lpoId' });
  // True once the selected PO has filled the receiving warehouse.
  const [warehouseFromPo, setWarehouseFromPo] = useState(false);

  const receivingWarehouseId = useWatch({
    control,
    name: 'receivingWarehouseId'
  });

  const { data: warehouseLocationRes } = useGET(
    `${API.DROPDOWN_WAREHOUSE_LOCATION}/${receivingWarehouseId}`,
    null,
    Boolean(receivingWarehouseId)
  );

  const warehouseLocationOptions = warehouseLocationRes?.data ?? [];

  /**
   * A bin picked under the previous warehouse does not exist under the new one,
   * so every row's bin is cleared. Note this also fires when the same warehouse
   * is re-selected — react-select emits onChange either way — which clears bins
   * unnecessarily but never submits a bin belonging to another warehouse.
   */
  const handleReceivingWarehouseChange = () => {
    (getValues('items') ?? []).forEach((_row, index) => {
      setValue(`items.${index}.warehouseLocationId`, '');
    });
  };

  const getItemValue = (index) =>
    toNumber(watchedItems?.[index]?.acceptedQty) *
    toNumber(watchedItems?.[index]?.unitRate);

  const getGrandTotal = () =>
    (watchedItems ?? []).reduce(
      (sum, _row, index) => sum + getItemValue(index),
      0
    );

  /**
   * PrefillFromLpo returns the LPO's header ids plus its lines. It leaves
   * `itemCode`/`description`/`uomName` null and sends quantities as strings, so
   * the labels are backfilled from ProductDropdown and the numbers coerced.
   *
   * Received/Accepted are deliberately NOT seeded from `orderedQty` — what
   * actually arrived is the whole point of a GRN and has to be entered.
   */
  const applyLpoPrefill = (prefill) => {
    if (prefill?.lpoNo) setValue('lpoNo', prefill.lpoNo);
    if (prefill?.vendorId) {
      setValue('vendorId', prefill.vendorId, { shouldValidate: true });
    }
    // Filled from the PO whenever it carries one.
    if (prefill?.receivingWarehouseId) {
      setValue('receivingWarehouseId', prefill.receivingWarehouseId, {
        shouldValidate: true
      });
      setWarehouseFromPo(true);
    }

    // The response lists its lines under `details`.
    const lines = prefill?.details ?? prefill?.items ?? [];
    if (!lines.length) return;

    // `replace`, not `setValue('items', …)` — only the field-array API
    // regenerates the row keys that `getRowIndex` matches on, so a plain
    // setValue would leave the rendered rows pointing at stale indexes.
    replace(
      lines.map((item) => {
        const product = productOptions.find((p) => p?.id === item?.productId);

        return {
          ...EMPTY_ITEM,
          productId: item?.productId ?? '',
          itemCode: item?.itemCode ?? product?.sku ?? '',
          description: item?.description ?? '',
          uomId: item?.uomId ?? product?.uomId ?? '',
          uomName: item?.uomName ?? product?.uomName ?? '',
          orderedQty: toNumber(item?.orderedQty),
          // The PO suggests the receipt; only these two can be changed.
          receivedQty: toNumber(item?.receivedQty ?? item?.remainingQty),
          acceptedQty: toNumber(item?.acceptedQty ?? item?.remainingQty),
          unitRate: toNumber(item?.unitRate),
          lpoItemId: item?.lpoItemId ?? null
        };
      })
    );
  };

  const { mutate: prefillFromLpo, isLoading: prefillInProgress } = useMutation(
    (lpoId) =>
      purchaseInventoryAxiosInstance.get(
        `${API.PREFILL_FROM_LPO_GRN}/${lpoId}`
      ),
    {
      onSuccess: (response) => applyLpoPrefill(response?.data?.data),
      onError: (error) =>
        notifyError(
          error?.response?.data?.message || 'Failed to load items from the LPO'
        )
    }
  );

  // `lpoNo` is a read-only mirror of the picked LPO — the payload carries both.
  const handleLpoChange = (option) => {
    setValue('lpoNo', option?.poNo ?? '');
    if (!option?.id) setWarehouseFromPo(false);

    // A GRN raised against an LPO has to come from that LPO's vendor, so the
    // LPO wins over whatever was selected. Guarded on `supplierId` being
    // present: clearing the LPO shouldn't also wipe the vendor, since a GRN can
    // be raised without one.
    if (option?.supplierId) {
      // `setValue` alone doesn't revalidate (the form is onSubmit mode), so a
      // showing "Vendor is required" error would otherwise linger.
      setValue('vendorId', option.supplierId, { shouldValidate: true });
    }

    // Only pull lines for a fresh GRN — on edit the saved rows are the truth,
    // and refetching would discard received/accepted quantities already keyed in.
    if (option?.id && !isUpdating) prefillFromLpo(option.id);
  };

  const goBack = () => navigate(-1);

  const onSaveSuccess = (message) => {
    notifySuccess(
      message ||
        (isUpdating ? 'GRN updated successfully' : 'GRN created successfully')
    );
    goBack();
  };

  // Received/Accepted-exceeds-Ordered is checked by the yup schema (inline
  // per-field errors), but the user should also get an explicit toast the
  // moment Save is blocked by it, rather than having to spot the red text.
  const getQtyValidationMessage = (itemErrors) => {
    for (const itemError of itemErrors ?? []) {
      const messages = [
        itemError?.receivedQty?.message,
        itemError?.acceptedQty?.message
      ].filter(Boolean);
      if (messages.length > 0) return messages.join(', ');
    }
    return null;
  };

  const onInvalid = () => {};

  const onSaveError = (error) => {
    notifyError(
      error?.response?.data?.message ||
        (isUpdating ? 'Failed to update GRN' : 'Failed to create GRN')
    );
  };

  const [addInProgress, setAddInProgress] = useState(false);

  const saveInProgress = addInProgress;

  const { run: postGrn, isLoading: postInProgress } = useDocumentWorkflowAction(
    {
      endpoint: API.POST_GRN,
      actionLabel: 'Post',
      pastTenseLabel: 'posted',
      documentLabel: 'GRN',
      // Status is now stale on this screen, so return to the refreshed list.
      onSuccess: goBack
    }
  );

  const handlePostGrn = () => postGrn({ id: rowId, documentNo: INFO?.grnNo });

  // Files picked on a new GRN go up after the GRN exists, with the id the Add
  // response returns. Throws on failure; the caller says what that means.
  const uploadFiles = async (grnId, files) => {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    await purchaseInventoryAxiosInstance.post(
      `${API.UPLOAD_GRN_ATTACHMENTS}/${grnId}`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
  };

  // `post` false = Save (draft); true = Receive & Post.
  const onSubmit = async (data, post) => {
    const payload = {
      // Backend-generated: the key stays in the contract, the value is always
      // null — there is no input for it.
      grnNo: isUpdating ? (INFO?.grnNo ?? null) : null,
      receiveDate: toDateOrNull(data.receiveDate),
      lpoId: emptyToNull(data.lpoId),
      lpoNo: emptyToNull(data.lpoNo?.trim()),
      vendorId: emptyToNull(data.vendorId),
      vendorInvoiceNo: emptyToNull(data.vendorInvoiceNo?.trim()),
      invoiceDate: toDateOrNull(data.invoiceDate),
      challanNo: emptyToNull(data.challanNo?.trim()),
      receivingWarehouseId: emptyToNull(data.receivingWarehouseId),
      qaById: emptyToNull(data.qaById),
      remarks: emptyToNull(data.remarks?.trim()),
      notes: emptyToNull(data.notes?.trim()),
      details: (data.items ?? []).map((item) => {
        const receivedQty = toNumber(item?.receivedQty);
        const acceptedQty = toNumber(item?.acceptedQty);
        return {
          productId: emptyToNull(item?.productId),
          itemCode: emptyToNull(item?.itemCode),
          description: emptyToNull(item?.description),
          uomId: emptyToNull(item?.uomId),
          orderedQty: toNumber(item?.orderedQty),
          receivedQty,
          acceptedQty,
          rejectedQty: Math.max(receivedQty - acceptedQty, 0),
          unitRate: toNumber(item?.unitRate),
          batchSerial: emptyToNull(item?.batchSerial),
          warehouseLocationId: emptyToNull(item?.warehouseLocationId),
          lpoItemId: emptyToNull(item?.lpoItemId)
        };
      }),
      post,
      ...(isUpdating ? { id: rowId } : {})
    };

    // Update: post false only saves; post true saves, then posts (the backend
    // does both on the one request).
    setAddInProgress(true);
    let grnId = isUpdating ? rowId : null;
    try {
      if (isUpdating) {
        await purchaseInventoryAxiosInstance.put(API.UPDATE_GRN, payload);
      } else {
        const response = await purchaseInventoryAxiosInstance.post(
          API.ADD_GRN,
          payload
        );
        const result = response?.data?.data;
        grnId = result?.id ?? (typeof result === 'string' ? result : null);
      }
    } catch (error) {
      setAddInProgress(false);
      onSaveError(error);
      return;
    }

    const files = Array.from(data?.files ?? []);
    if (files.length > 0) {
      try {
        if (!grnId) throw new Error('The GRN id was not returned');
        await uploadFiles(grnId, files);
      } catch (error) {
        // The GRN itself is saved - say so rather than inviting a duplicate.
        notifyError(
          `GRN saved, but the attachments were not uploaded. ${
            error?.response?.data?.message ?? error?.message ?? ''
          }`
        );
        setAddInProgress(false);
        goBack();
        return;
      }
    }

    setAddInProgress(false);
    onSaveSuccess(
      post
        ? 'GRN received and posted successfully'
        : isUpdating
          ? 'GRN updated successfully'
          : null
    );
  };

  const submitSave = handleSubmit((data) => onSubmit(data, false), onInvalid);
  const submitPost = handleSubmit((data) => onSubmit(data, true), onInvalid);

  const headerFields = getHeaderFields({
    vendorOptions,
    warehouseOptions,
    lpoOptions,
    qaByOptions,
    vendorDisabled: Boolean(selectedLpoId),
    warehouseDisabled:
      Boolean(selectedLpoId) && (warehouseFromPo || isUpdating),
    onLpoChange: handleLpoChange,
    onReceivingWarehouseChange: handleReceivingWarehouseChange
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

  const getRowIndex = (row) => fields.findIndex((field) => field.id === row.id);

  const itemHeadings = getItemHeadings({
    control,
    errors,
    productOptions,
    warehouseLocationOptions,
    getRowIndex,
    getItemValue,
    setValue,
    disabled: isViewMode,
    hasReceivingWarehouse: Boolean(receivingWarehouseId)
  });

  // Rows come from the PO, so none can be added or removed.
  const itemActionIcons = [];

  let pageTitle = 'GRN / New';
  let breadcrumbSubMenu = CREATE;
  if (isViewMode) {
    pageTitle = 'GRN / Details';
    breadcrumbSubMenu = VIEW;
  } else if (isUpdating) {
    pageTitle = 'GRN / Update';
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
              <form onSubmit={(e) => e.preventDefault()}>
                <SectionTitle>Receive Information</SectionTitle>
                <div className="row g-3 mb-4">
                  {headerFields.map(renderField)}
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

                <div className="d-flex justify-content-end mt-3">
                  <div
                    className="d-flex justify-content-between align-items-center gap-3"
                    style={{ minWidth: '320px' }}>
                    <strong>Total Received Value</strong>
                    <input
                      type="text"
                      className="form-control text-end fw-bold"
                      style={{ maxWidth: '160px' }}
                      value={amountFormatter(getGrandTotal())}
                      disabled
                      readOnly
                    />
                  </div>
                </div>

                <div className="row mt-4 align-items-start">
                  <div className="col-12 col-lg-8">
                    <label className="col-form-label fw-semibold">
                      Remarks
                    </label>
                    <CommonInputFields
                      control={control}
                      errors={errors}
                      name="remarks"
                      type="textarea"
                      placeholder="Enter Remarks"
                      rows={3}
                      maxLength={255}
                      noBottomMargin
                      disabled={isViewMode}
                      readOnly={isViewMode}
                    />
                  </div>
                  <div className="col-12 col-lg-4">
                    <label className="col-form-label fw-semibold">
                      Attachment
                    </label>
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
                    <QuotationAttachmentList
                      attachments={visibleAttachments}
                      onAttachmentDeleted={(attachment) =>
                        setDeletedAttachmentIds((ids) => [
                          ...ids,
                          attachment?.id
                        ])
                      }
                      downloadEndpoint={API.DOWNLOAD_GRN_ATTACHMENT}
                      deleteEndpoint={API.DELETE_GRN_ATTACHMENT}
                      canDelete={isUpdating}
                      canDownload={false}
                    />
                  </div>
                </div>

                <div className="d-flex justify-content-end gap-3 mt-4 pt-3 border-top">
                  <Button
                    type="button"
                    variant="outline-danger"
                    onClick={
                      isViewMode ? goBack : () => reset(buildGrnEmptyValues())
                    }
                    disabled={saveInProgress}>
                    {isViewMode ? 'Close' : 'Clear'}
                  </Button>

                  {isViewMode &&
                    hasUpdatePermission &&
                    isDraftDocument(INFO?.statusName) && (
                      <Button
                        type="button"
                        variant="info"
                        onClick={handlePostGrn}
                        disabled={postInProgress}>
                        Post
                      </Button>
                    )}

                  {!isViewMode && (
                    <>
                      <Button
                        type="button"
                        variant="success"
                        onClick={submitSave}
                        // Rows are mid-replacement while the LPO prefill is in flight.
                        disabled={saveInProgress || prefillInProgress}>
                        {isUpdating ? 'Update' : 'Save'}
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        onClick={submitPost}
                        disabled={saveInProgress || prefillInProgress}>
                        Receive &amp; Post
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

export default GrnCreateOrModify;
