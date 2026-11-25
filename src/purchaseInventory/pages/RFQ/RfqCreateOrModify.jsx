// --- third-party packages ---
import { useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { useFieldArray, useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useGET from '@purchaseInventory/hooks/use-get.hook';
import { isDraftDocument } from '@purchaseInventory/hooks/useDocumentWorkflowAction';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';
import {
  emptyToNull,
  parseDateOnly,
  toDateOrNull,
  toNumber
} from '@purchaseInventory/Utils/documentFormHelpers';
import purchaseInventoryAxiosInstance from '@purchaseInventory/Utils/purchaseInventoryAxiosInstance';

// --- other modules ---
import RichTextEditorController from '@/common/components/FormComponents/RichTextEditorController';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonTable from '@accounting/components/common/CommonTable';
import useAccountingGET from '@accounting/hooks/use-get.hook';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import amountFormatter from '@accounting/utils/other-text';
import { API as REQUISITION_API } from '@requisition/api/endpoints';
import CustomAttachment from '@requisition/components/custom/CustomAttachment';
import requisitionAPI from '@requisition/helpers/requisitionAPI';
import useRequisitionGET from '@requisition/hooks/useGet';

// --- local ---
import RfqAttachmentList from './RfqAttachmentList';
import rfqCreateSchema from './rfqCreateSchema';
import {
  EMPTY_ITEM,
  RFQ_PURPOSE,
  buildRfqEmptyValues,
  getRfqHeaderFields,
  getRfqItemHeadings
} from './rfqSetup.constants';
import styles from './rfqCreate.module.css';

// Purchase Requisition No: approved requisitions of the Purchase type
// (`requisitionType` = 1 is the backend's id for Purchase) - the same request
// the requisition-creation page's "Purchase Reference" makes. Module-level so
// the query key keeps a stable identity across renders.
const PURCHASE_REQUISITION_PARAMS = { requisitionType: 1 };

const splitRequisitionNos = (value) =>
  String(value ?? '')
    .split(',')
    .map((code) => code.trim())
    .filter(Boolean)
    .map((code) => ({ label: code, value: code }));

// Maps a saved RFQ (Rfq/Get/{id}) onto the form. The response shape is not
// documented - vendors are accepted as `supplierIds` or as a `suppliers` list.
const buildFormValues = (info, supplierOptions) => {
  const supplierIds = (
    info?.supplierIds ??
    info?.suppliers?.map((s) => s?.supplierId ?? s?.id) ??
    []
  ).map(String);

  return {
    ...buildRfqEmptyValues(),
    rfqNo: info?.rfqNo ?? '',
    // Saved as one comma-separated string; the field holds one option per code.
    requisitionNos: splitRequisitionNos(info?.requisitionNos),
    subject: info?.subject ?? '',
    currencyId: info?.currencyId ?? '',
    supplierIds: supplierOptions.filter((o) =>
      supplierIds.includes(String(o.value))
    ),
    orderingDate: parseDateOnly(info?.orderingDate),
    deliveryDate: parseDateOnly(info?.deliveryDate),
    submissionDeadline: parseDateOnly(info?.submissionDeadline),
    deliveryWarehouseId: info?.deliveryWarehouseId ?? '',
    details: info?.details ?? '',
    items: info?.items?.length
      ? info.items.map((item) => ({
          ...EMPTY_ITEM,
          productId: item?.productId ?? '',
          // Same split as picking a product: Item Description is the product's
          // name, Specification is the saved description (`specification` has
          // no RFQ API field, so the saved description fills it).
          productLabel: item?.productName ?? item?.description ?? '',
          description: item?.productName ?? item?.description ?? '',
          specification: item?.productName ? (item?.description ?? '') : '',
          unit: item?.uomName ?? '',
          uomId: item?.uomId ?? '',
          quantity: item?.quantity ?? 1,
          unitPrice: item?.estUnitPrice ?? '',
          remarks: item?.remarks ?? ''
        }))
      : [EMPTY_ITEM]
  };
};

const RfqCreateOrModify = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // The list tab the user was on decides the RFQ's purpose.
  const MODE = location.state?.mode;
  const isUpdating = MODE === 'update';
  const rowId = location.state?.data?.id;

  const { MOTHER_MENU, ACTIVE_MENU, CREATE, UPDATE } = BREADCRUMB_TEXT.rfq;

  const { data: rfqRes, refetch: refetchRfq } = useGET(
    `${API.GET_RFQ}/${rowId}`,
    null,
    isUpdating && Boolean(rowId)
  );
  const INFO = rfqRes?.data ?? {};

  // Only a draft can still be sent. The list row's status is available at
  // once; the loaded record's takes over (both carry `statusName`).
  const canSendRfq =
    !isUpdating ||
    isDraftDocument(INFO.statusName ?? location.state?.data?.statusName);

  // The list tab decides a new RFQ's purpose; a saved RFQ keeps its own.
  const purpose = INFO.purpose ?? location.state?.purpose ?? RFQ_PURPOSE.TRADE;

  // ---- dropdowns ----
  const { data: supplierRes } = useAccountingGET(
    ACCOUNTING_API.SUPPLIER_DD,
    null,
    true
  );
  const supplierOptions = (supplierRes?.data ?? []).map((s) => ({
    label: s?.name,
    value: s?.id
  }));

  const { data: currencyRes } = useAccountingGET(
    ACCOUNTING_API.DropdownForCurrency,
    null,
    true
  );
  const currencyOptions = (currencyRes?.data ?? []).map((c) => {
    const code = c?.code ?? c?.currencyCode ?? c?.isoCode ?? '';
    return { ...c, code, displayLabel: code || c?.name };
  });

  const { data: warehouseRes } = useGET(API.DROPDOWN_WAREHOUSE, null, true);
  const warehouseOptions = warehouseRes?.data ?? [];

  const { data: uomRes } = useGET(API.DROPDOWN_UOM, null, true);
  const uomOptions = uomRes?.data ?? [];

  // The label is the requisition CODE and so is the stored value: the Add /
  // Update payload carries `requisitionNos` as that code string. The row's `id`
  // is only needed to load its items (see handleRequisitionChange).
  const { data: requisitionRes } = useRequisitionGET({
    apiEndpoint: REQUISITION_API.GET_APPROVED_REQUISITION_DROPDOWN__URL,
    queryParams: PURCHASE_REQUISITION_PARAMS
  });
  const requisitionOptions = (requisitionRes?.data ?? []).map((option) => {
    // This endpoint's rows carry the code as `code`; same fallbacks as the
    // requisition page's Purchase Reference.
    const code = option?.code || option?.requisitionCode || option?.name;
    return { label: code, value: code, id: option?.id };
  });

  // ---- form ----
  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(rfqCreateSchema),
    defaultValues: buildRfqEmptyValues(),
    values: isUpdating ? buildFormValues(INFO, supplierOptions) : undefined
  });

  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: 'items'
  });
  const watchItems = watch('items');

  // A picked Purchase Requisition owns the table: its lines are read-only
  // (no editing, adding or removing) until the requisition is cleared.
  const watchRequisitionNos = watch('requisitionNos');
  const isLocked = watchRequisitionNos?.length > 0;

  /**
   * Picking a Purchase Requisition fills the items table from that
   * requisition's `requisitionDetails` (Get/{id}, requisition service) - the
   * same source and behaviour as Purchase Reference on requisition-creation.
   * Clearing it puts back one empty row.
   *
   * Runs from the dropdown's change handler, not an effect on the value, so
   * opening a saved RFQ (which hydrates the same field) never overwrites its
   * own saved items.
   *
   * A requisition line is free text (description / unit / specification) and
   * has no product, so Item Code stays empty for the user to pick; Quantity,
   * Est. Unit Price, Description and Remarks (from Specification) are filled.
   */
  // Unit and UOM are the same thing, so a requisition's unit text is matched
  // to the UOM list loosely: case, spacing and a plural ("Inches" ~ "Inch")
  // do not matter; the UOM's code is tried as well as its name.
  const unitKeys = (text) => {
    const base = String(text ?? '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ');
    return [base, base.replace(/es$/, ''), base.replace(/s$/, '')].filter(
      Boolean
    );
  };

  const findUomByName = (name) => {
    const wanted = unitKeys(name);
    return uomOptions.find((uom) =>
      [uom?.name, uom?.code].some((candidate) =>
        unitKeys(candidate).some((key) => wanted.includes(key))
      )
    );
  };

  const findUomIdByName = (name) => findUomByName(name)?.id;

  // CommonTable keys its rows by index, so after `replace()` the existing
  // inputs keep showing their old values (the form state is right - the totals
  // moved - but Description, Unit, Price stayed blank). Bumping this key after
  // each replace remounts the table against the new values; the same remount
  // requisition-creation does when its Purchase Reference changes.
  const [itemsTableKey, setItemsTableKey] = useState(0);

  const replaceItems = (rows) => {
    replace(rows);
    setItemsTableKey((key) => key + 1);
  };

  // `selected` is the multi-select's value: one {label, value, id} per picked
  // requisition. The table lists the lines of ALL of them, in pick order; the
  // totals below are computed from the table, so they combine every line.
  const handleRequisitionChange = async (selected) => {
    const picked = (selected ?? []).filter((option) => option?.id);
    if (!picked.length) {
      replaceItems([EMPTY_ITEM]);
      return;
    }

    try {
      const responses = await Promise.all(
        picked.map((option) =>
          requisitionAPI.get(
            `${REQUISITION_API.GET_REQUISITION__URL}/${option.id}`
          )
        )
      );
      const lines = responses.flatMap(
        (response) => response?.data?.data?.requisitionDetails ?? []
      );

      // The same product in the same unit, across (or within) the picked
      // requisitions, is ONE row: quantities add up. Lines without a product
      // id are never merged (nothing proves they are the same item). When the
      // unit prices differ, the row carries the quantity-weighted average, so
      // quantity x price still equals the sum of the original line totals.
      const merged = [];
      const mergeIndexByKey = new Map();
      lines.forEach((line) => {
        // The unit shows the UOM's own name once it matches.
        const uom = findUomByName(line?.unit);
        const quantity = toNumber(line?.quantity ?? 1);
        const unitPrice = toNumber(line?.unitPrice);
        const unitKey = uom?.id ?? unitKeys(line?.unit)[0] ?? '';
        const mergeKey = line?.productId
          ? `${line.productId}|${unitKey}`
          : null;

        const existingIndex =
          mergeKey !== null ? mergeIndexByKey.get(mergeKey) : undefined;
        if (existingIndex !== undefined) {
          const row = merged[existingIndex];
          row.totalAmount += quantity * unitPrice;
          row.quantity += quantity;
          const spec = String(line?.specification ?? '').trim();
          if (spec && !row.specification.split('\n').includes(spec)) {
            row.specification = row.specification
              ? `${row.specification}\n${spec}`
              : spec;
          }
          return;
        }

        if (mergeKey !== null) mergeIndexByKey.set(mergeKey, merged.length);
        merged.push({
          ...EMPTY_ITEM,
          productId: line?.productId ?? '',
          productLabel: line?.itemDescription ?? '',
          description: line?.itemDescription ?? '',
          specification: String(line?.specification ?? '').trim(),
          unit: uom?.name ?? line?.unit ?? '',
          uomId: uom?.id ?? '',
          quantity,
          hadPrice: line?.unitPrice !== null && line?.unitPrice !== undefined,
          rawUnitPrice: line?.unitPrice ?? '',
          totalAmount: quantity * unitPrice
        });
      });

      replaceItems(
        merged.length
          ? merged.map(({ totalAmount, hadPrice, rawUnitPrice, ...row }) => ({
              ...row,
              unitPrice:
                hadPrice && row.quantity > 0
                  ? Number((totalAmount / row.quantity).toFixed(4))
                  : rawUnitPrice
            }))
          : [EMPTY_ITEM]
      );
    } catch (error) {
      notifyError(
        error?.response?.data?.message || 'Failed to load the requisition items'
      );
    }
  };

  const getRowIndex = (row) => fields.findIndex((f) => f.id === row.id);

  const getRowTotal = (index) =>
    toNumber(watchItems?.[index]?.quantity) *
    toNumber(watchItems?.[index]?.unitPrice);

  const totalQty = (watchItems ?? []).reduce(
    (sum, item) => sum + toNumber(item?.quantity),
    0
  );
  const grandTotal = (watchItems ?? []).reduce(
    (sum, _item, index) => sum + getRowTotal(index),
    0
  );

  // ---- submit ----
  const [saving, setSaving] = useState(false);
  const saveInProgress = saving;

  const submitRfq = async (data, send) => {
    // Unit and UOM are the same thing: the form holds the unit NAME, and the
    // API's `uomId` is looked up from it here (a hand pick already set it).
    const uomIdOf = (item) => item?.uomId || findUomIdByName(item?.unit);
    const unmatched = (data?.items ?? []).find((item) => !uomIdOf(item));
    if (unmatched) {
      notifyError(
        `Unit "${unmatched?.unit}" is not in the UOM list. Pick a unit from the list.`
      );
      return;
    }

    const payload = {
      purpose,
      requisitionNos: emptyToNull(
        (data?.requisitionNos ?? []).map((option) => option?.value).join(',')
      ),
      subject: data?.subject?.trim(),
      currencyId: data?.currencyId,
      orderingDate: toDateOrNull(data?.orderingDate),
      deliveryDate: toDateOrNull(data?.deliveryDate),
      submissionDeadline: toDateOrNull(data?.submissionDeadline),
      deliveryWarehouseId: data?.deliveryWarehouseId,
      details: emptyToNull(data?.details),
      supplierIds: (data?.supplierIds ?? []).map((s) => s?.value ?? s),
      send,
      ...(isUpdating && { id: rowId }),
      items: (data?.items ?? []).map((item, index) => ({
        slNo: index + 1,
        productId: item?.productId,
        description: emptyToNull(item?.description),
        uomId: uomIdOf(item),
        quantity: toNumber(item?.quantity),
        estUnitPrice: toNumber(item?.unitPrice),
        estAmount: toNumber(item?.quantity) * toNumber(item?.unitPrice),
        remarks: emptyToNull(item?.remarks)
      }))
    };

    setSaving(true);
    let savedId = rowId;
    // The backend's own wording; on Send it says how many vendors were e-mailed.
    let responseMessage;
    try {
      if (isUpdating) {
        const response = await purchaseInventoryAxiosInstance.put(
          API.UPDATE_RFQ,
          payload
        );
        responseMessage = response?.data?.message;
      } else {
        const response = await purchaseInventoryAxiosInstance.post(
          API.ADD_RFQ,
          payload
        );
        savedId = response?.data?.data?.id;
        responseMessage = response?.data?.message;
      }
    } catch (error) {
      setSaving(false);
      notifyError(
        error?.response?.data?.message ||
          (isUpdating ? 'Failed to update RFQ' : 'Failed to create RFQ')
      );
      return;
    }

    const files = Array.from(data?.files ?? []);
    if (files.length > 0) {
      try {
        if (!savedId) {
          throw new Error('The server did not return the RFQ id.');
        }
        const formData = new FormData();
        files.forEach((file) => formData.append('files', file));
        await purchaseInventoryAxiosInstance.post(
          `${API.UPLOAD_RFQ_ATTACHMENTS}/${savedId}`,
          formData,
          { headers: { 'Content-Type': 'multipart/form-data' } }
        );
      } catch (error) {
        // The RFQ itself is saved - say so rather than inviting a duplicate.
        notifyError(
          `RFQ saved, but the attachments were not uploaded. ${
            error?.response?.data?.message ?? error?.message ?? ''
          }`
        );
        setSaving(false);
        navigate(-1);
        return;
      }
    }

    setSaving(false);

    notifySuccess(
      send
        ? responseMessage || 'RFQ sent successfully'
        : isUpdating
          ? 'RFQ updated successfully'
          : 'RFQ saved successfully'
    );
    navigate(-1);
  };

  const handleSave = handleSubmit((data) => submitRfq(data, false));
  const handleSend = handleSubmit((data) => submitRfq(data, true));

  const handleClear = () => reset(buildRfqEmptyValues());

  const itemHeadings = getRfqItemHeadings({
    control,
    errors,
    uomOptions,
    getRowIndex,
    getRowTotal,
    setValue,
    onRemove: remove,
    onAppend: () => append(EMPTY_ITEM),
    canRemove: fields.length > 1,
    watchItems,
    isLocked
  });

  const headerFields = getRfqHeaderFields({
    supplierOptions,
    currencyOptions,
    warehouseOptions,
    requisitionOptions,
    onRequisitionChange: handleRequisitionChange
  });

  return (
    <>
      <AccPageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={ACTIVE_MENU}
        subMenus={[isUpdating ? UPDATE : CREATE]}
        isBack
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {isUpdating ? 'Update RFQ' : 'New RFQ'}
              </h4>
            </div>

            <div className="card-body">
              <form onSubmit={(e) => e.preventDefault()}>
                <div className="row g-3 mb-4">
                  {headerFields.map((field) => (
                    <div className="col-12 col-lg-6" key={field.name}>
                      {/* The row's g-3 gutter already spaces the rows; the field's
                          own bottom margin would double it. */}
                      <CommonInputFields
                        control={control}
                        errors={errors}
                        noBottomMargin
                        {...field}
                      />
                    </div>
                  ))}
                </div>

                {/* Same layout as the requisition details table: heading, then
                    CommonTable with the totals row passed as its `children`. */}
                <div className="d-flex align-items-center gap-2 mt-2">
                  <h5 className="mb-0"># Requested Items</h5>
                  {watchRequisitionNos?.length > 0 && (
                    <small className="text-muted">
                      Loaded from{' '}
                      {watchRequisitionNos
                        .map((option) => option?.label)
                        .join(', ')}{' '}
                      · {fields.length} line(s)
                    </small>
                  )}
                </div>
                <CommonTable
                  key={itemsTableKey}
                  headings={itemHeadings}
                  data={fields}
                  isLoading={false}
                  page={0}
                  size={0}
                  disablePagination
                  hasScrollAnimation={false}>
                  {/* 9 columns: SL, Item Description, Specification, Quantity,
                      Unit, Est. Unit Price, Est. Total, Remarks, action. */}
                  <tr className="item-center">
                    <td colSpan={3} className="text-end">
                      <p className="fs-4 fw-medium p-1">Total Qty:</p>
                    </td>
                    <td>
                      <input
                        type="text"
                        className="form-control text-end"
                        value={totalQty}
                        disabled
                        readOnly
                      />
                    </td>
                    <td />
                    <td className="text-end">
                      <p className="fs-4 fw-medium p-1">Grand Total:</p>
                    </td>
                    <td>
                      <input
                        type="text"
                        className="form-control text-end"
                        value={amountFormatter(grandTotal)}
                        disabled
                        readOnly
                      />
                    </td>
                    <td colSpan={2} />
                  </tr>
                </CommonTable>
                {errors?.items?.message && (
                  <small className="text-danger">{errors.items.message}</small>
                )}

                <div className="row p-0 m-0 mt-3">
                  <div className={`col-12 ${styles.detailsCol}`}>
                    <div
                      className="form-group mb-3 row"
                      style={{ isolation: 'isolate' }}>
                      <label
                        className="col-12 col-form-label fs-5 text-start"
                        htmlFor="details">
                        Details
                      </label>
                      <div className="col-12">
                        <RichTextEditorController
                          control={control}
                          name="details"
                        />
                      </div>
                    </div>
                  </div>
                  <div className={`col-12 ${styles.attachmentCol}`}>
                    <div
                      className="form-group mb-3 row"
                      style={{ isolation: 'isolate' }}>
                      <label
                        className="col-12 col-form-label mt-0 fs-5 text-start"
                        htmlFor="files">
                        Attachment
                      </label>
                      <div className="col-12 overflow-hidden">
                        <CustomAttachment
                          control={control}
                          multiple
                          lengthInfo="(Width: 250px X Height: 250px)"
                          aspectRatioInfo="100/100"
                          registerName="files"
                          // Fills the column's width, as on the requisition form.
                          customStyle={{ width: '100%' }}
                        />
                        {isUpdating && (
                          <RfqAttachmentList
                            attachments={INFO.attachments}
                            canDelete
                            onDeleted={refetchRfq}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="d-flex justify-content-center gap-3">
                  <Button
                    type="button"
                    variant="danger"
                    onClick={handleClear}
                    disabled={saveInProgress}>
                    Clear
                  </Button>
                  <Button
                    type="button"
                    variant="success"
                    onClick={handleSave}
                    disabled={saveInProgress}>
                    Save
                  </Button>
                  {canSendRfq && (
                    <Button
                      type="button"
                      variant="success"
                      onClick={handleSend}
                      disabled={saveInProgress}>
                      Send RFQ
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

export default RfqCreateOrModify;
