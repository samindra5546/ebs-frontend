// --- third-party packages ---
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useGET from '@purchaseInventory/hooks/use-get.hook';
import usePost from '@purchaseInventory/hooks/use-post.hook';
import QuotationAttachmentList from '@purchaseInventory/pages/Quotation/QuotationAttachmentList';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';
import {
  renderDate,
  renderQuantity
} from '@purchaseInventory/Utils/listRenderers';

// --- other modules ---
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonTable from '@accounting/components/common/CommonTable';
import useAccountingGET from '@accounting/hooks/use-get.hook';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import RequisitionPreviewFiles from '@requisition/components/common/RequisitionPreviewFiles';
import CustomAttachment from '@requisition/components/custom/CustomAttachment';

// --- local ---
import { toStockIssueFormData } from './stockIssueFormData';

const buildItemHeadings = ({ control, getRowIndex, disabled }) => [
  { label: 'Item Code', key: 'itemCode' },
  { label: 'Product', key: 'productName' },
  { label: 'Description', key: 'itemDescription' },
  { label: 'Specification', key: 'specification' },
  { label: 'Unit', key: 'unit' },
  { label: 'UOM', key: 'uomName' },
  {
    label: 'Requested Qty',
    key: 'requestedQty',
    className: 'text-end',
    render: renderQuantity
  },
  {
    // `availableQty` on the item is null; the figure is in `warehouseStocks`.
    label: 'Available Qty',
    key: 'warehouseStocks',
    className: 'text-end',
    render: (value, row) => {
      if (row?.availableQty !== null && row?.availableQty !== undefined)
        return renderQuantity(row.availableQty);
      if (!value?.length) return '-';
      return renderQuantity(
        value.reduce((sum, stock) => sum + Number(stock?.qtyAvailable ?? 0), 0)
      );
    }
  },
  {
    // The only column that can be changed in the table.
    label: 'Issue Qty',
    key: 'issueQty',
    style: { width: '130px', minWidth: '130px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={{}}
        type="quantityStepper"
        name={`items.${getRowIndex(row)}.issueQty`}
        min={0}
        allowDecimal
        nestedData
        disabled={disabled}
      />
    )
  },
  {
    label: 'Availability',
    key: 'isProductAvailable',
    className: 'text-center',
    render: (value) => (
      <span className={`badge ${value ? 'bg-success' : 'bg-danger'}`}>
        {value ? 'Available' : 'Not available'}
      </span>
    )
  }
];

/**
 * Read-only view of one pending stock requisition
 * (StockIssue/StockRequisitionDetails/{requisitionId}). The id comes from
 * the route params.
 */
const StockRequisitionDetails = () => {
  const { requisitionId } = useParams();
  const navigate = useNavigate();
  const { MOTHER_MENU, ACTIVE_MENU } = BREADCRUMB_TEXT.stockIssue;

  const { data: res, isLoading } = useGET(
    `${API.STOCK_REQUISITION_DETAILS_STOCK_ISSUE}/${requisitionId}`,
    null,
    Boolean(requisitionId)
  );
  const info = res?.data;
  // Once issued, the response carries the saved issue (same shape as
  // StockIssue/Get/{id}); a pending requisition has `stockIssue: null`.
  const issued = info?.stockIssue ?? null;
  const isIssued = Boolean(issued);

  const { data: departmentRes } = useAccountingGET(
    ACCOUNTING_API.DEPARTMENT_INFO_DROPDOWN,
    null,
    true
  );
  const { data: employeeRes } = useAccountingGET(
    ACCOUNTING_API.EMPLOYEE_DD,
    null,
    true
  );
  const { data: warehouseRes } = useGET(API.DROPDOWN_WAREHOUSE, null, true);
  const warehouseOptions = warehouseRes?.data ?? [];
  const departmentOptions = departmentRes?.data ?? [];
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

  // Starts from what the server holds; memoised so the form is not reset on
  // every render.
  // `requestedById` is the USER's id, not an employee id, so it can never match
  // the employee dropdown. The employee code in the response is what links them.
  const requestedEmployeeId = useMemo(() => {
    // The response now names the employee directly.
    if (info?.requestedByEmployeeId) return info.requestedByEmployeeId;
    const code = String(info?.requestedByEmployeeCode ?? '').toLowerCase();
    const match = employeeOptions.find(
      (employee) =>
        (code &&
          String(
            employee?.employeeCode ?? employee?.code ?? ''
          ).toLowerCase() === code) ||
        employee?.employeeId === info?.requestedById
    );
    return match?.employeeId ?? '';
  }, [employeeOptions, info]);

  const formValues = useMemo(
    () => ({
      fromWarehouseId: issued?.fromWarehouseId ?? '',
      departmentId: info?.departmentId ?? '',
      requestedById: requestedEmployeeId,
      receivedById: info?.receivedById ?? '',
      // The issue's own remarks once issued; before that, the requisition's.
      remarks: (isIssued ? issued?.remarks : info?.remarks) ?? '',
      items: (info?.items ?? []).map((item) => ({
        ...item,
        requestedQty: Number(item?.requestedQty ?? 0),
        // Starts from what the server has already recorded to issue, else the
        // full requested quantity.
        issueQty: Number(item?.issueQty ?? item?.requestedQty ?? 0)
      })),
      files: []
    }),
    [info, issued, isIssued, requestedEmployeeId]
  );
  const { control, handleSubmit } = useForm({ values: formValues });

  // Remarks is as tall as the attachment box beside it.
  const attachmentBoxRef = useRef(null);
  const [attachmentHeight, setAttachmentHeight] = useState(null);
  useEffect(() => {
    const node = attachmentBoxRef.current;
    if (!node || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() =>
      setAttachmentHeight(Math.round(node.getBoundingClientRect().height))
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [info]);

  const goBack = () => navigate(-1);

  const { mutate: issueRequisition, isLoading: saving } = usePost(
    API.ADD_STOCK_ISSUE,
    (message) => {
      notifySuccess(message || 'Stock requisition issued successfully');
      goBack();
    },
    (error) =>
      notifyError(
        error?.response?.data?.message || 'Failed to issue stock requisition'
      ),
    true
  );

  // StockIssue/Add payload. The table's quantity is what gets issued;
  // `requestedQty` stays the requisition's original. Sent as multipart; the
  // chosen files go under `Attachments`.
  const onSave = (data) => {
    if (!data?.fromWarehouseId) {
      notifyError('Select the warehouse to issue from');
      return;
    }
    const requester = employeeOptions.find(
      (employee) => employee?.employeeId === data?.requestedById
    );
    const savedItems = info?.items ?? [];
    const payload = {
      issueDate: new Date().toISOString(),
      requisitionId,
      fromWarehouseId: data.fromWarehouseId,
      toDepartmentId: data.departmentId || null,
      issuedById: requester?.employeeId || null,
      issuedBy: requester?.displayLabel || info?.requestedByName || null,
      receivedById: data.receivedById || null,
      receivedBy:
        employeeOptions.find(
          (employee) => employee?.employeeId === data?.receivedById
        )?.displayLabel ||
        info?.receivedByName ||
        null,
      remarks: data.remarks?.trim() || null,
      items: (data.items ?? []).map((item, index) => ({
        productId: item?.productId || null,
        itemCode: item?.itemCode || null,
        description: item?.itemDescription || null,
        uomId: item?.uomId || null,
        requestedQty: Number(savedItems[index]?.requestedQty) || 0,
        // Stock Issue mode (no AgainstMrId) takes the quantity as `IssueQty`.
        issueQty: Number(item?.issueQty) || 0,
        requisitionDetailId: item?.requisitionDetailId
      }))
    };
    issueRequisition(toStockIssueFormData(payload, data?.files));
  };

  const getRowIndex = (row) =>
    (info?.items ?? []).findIndex(
      (item) => item?.requisitionDetailId === row?.requisitionDetailId
    );
  const itemHeadings = buildItemHeadings({
    control,
    getRowIndex,
    disabled: isIssued
  });

  // Read-only form look: right-aligned label + greyed field. `full` rows span
  // the whole width, the rest sit two to a row.
  const fields = [
    { label: 'Requisition Code', value: info?.requisitionCode },
    { label: 'Requisition Date', value: renderDate(info?.requisitionDate) },
    { label: 'Subject', value: info?.subject, full: true },
    { label: 'Type', value: info?.requisitionTypeName },
    { label: 'Priority', value: info?.priorityName },
    { label: 'Required Date', value: renderDate(info?.requiredDate) },
    { label: 'Approved Date', value: renderDate(info?.approvedDate) },
    { label: 'Issue Status', value: info?.issueStatusName },
    // What was saved on the issue, once there is one.
    ...(isIssued
      ? [
          { label: 'Stock Issue No', value: issued?.stockIssueNo },
          { label: 'Issued By', value: issued?.issuedBy },
          { label: 'Aircraft Reg', value: issued?.aircraftReg },
          { label: 'Work Order No', value: issued?.workOrderNo },
          { label: 'Notes', value: issued?.notes, full: true }
        ]
      : [])
  ];

  return (
    <>
      <AccPageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={ACTIVE_MENU}
        subMenus={['Pending']}
        isBack
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Stock Requisition Details</h4>
            </div>
            <div className="card-body">
              {isLoading && <p className="mb-0">Loading...</p>}
              {info && (
                <>
                  <div className="row mb-4">
                    {fields.map(({ label, value, full }) => (
                      <div
                        key={label}
                        className={full ? 'col-12' : 'col-12 col-lg-6'}>
                        <div className="row align-items-center mb-3">
                          <label
                            className={`col-12 col-sm-4 ${
                              full ? 'col-lg-2' : 'col-lg-4'
                            } col-form-label fw-semibold text-sm-end`}>
                            {label}
                          </label>
                          <div className="col">
                            <input
                              type="text"
                              className="form-control"
                              value={value || '-'}
                              disabled
                              readOnly
                            />
                          </div>
                        </div>
                      </div>
                    ))}

                    {/* Same row as the read-only facts, so the dropdowns fill the
                        empty slot beside Issue Status instead of leaving a gap. */}
                    {[
                      {
                        label: 'From Warehouse',
                        name: 'fromWarehouseId',
                        type: 'searchableDropdown',
                        options: warehouseOptions,
                        labelKey: 'name',
                        valueKey: 'id',
                        placeholder: 'Select Warehouse',
                        required: true
                      },
                      {
                        label: 'Department',
                        name: 'departmentId',
                        type: 'searchableDropdown',
                        options: departmentOptions,
                        labelKey: 'name',
                        valueKey: 'id',
                        placeholder: 'Select Department'
                      },
                      {
                        label: 'Requested By',
                        disabled: true,
                        readOnly: true,
                        name: 'requestedById',
                        type: 'searchableDropdown',
                        options: employeeOptions,
                        labelKey: 'displayLabel',
                        valueKey: 'employeeId',
                        placeholder: 'Select Employee'
                      },
                      {
                        label: 'Received By',
                        name: 'receivedById',
                        type: 'searchableDropdown',
                        options: employeeOptions,
                        labelKey: 'displayLabel',
                        valueKey: 'employeeId',
                        placeholder: 'Select Employee'
                      }
                    ]
                      .map((field) =>
                        isIssued
                          ? { ...field, disabled: true, readOnly: true }
                          : field
                      )
                      .map((field) => (
                        <div className="col-12 col-lg-6" key={field.name}>
                          <div className="row align-items-center mb-3">
                            <label className="col-12 col-sm-4 col-lg-4 col-form-label fw-semibold text-sm-end">
                              {field.label}
                            </label>
                            <div className="col">
                              <CommonInputFields
                                control={control}
                                errors={{}}
                                isClearable
                                noBottomMargin
                                {...field}
                                label=""
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>

                  <h5 className="mb-2"># Items</h5>
                  <CommonTable
                    headings={itemHeadings}
                    data={{ data: info?.items ?? [] }}
                    isLoading={false}
                    page={0}
                    size={0}
                  />

                  {info?.requisitionAttachments?.length > 0 && (
                    <div className="mt-4">
                      <label className="col-form-label fw-semibold">
                        Requisition Attachments
                      </label>
                      <RequisitionPreviewFiles
                        hideDeleteBtn
                        files={info.requisitionAttachments}
                      />
                    </div>
                  )}

                  <div className="row mt-4">
                    <div className="col-12 col-lg-6">
                      {/* Same label markup as Attachment so both boxes start level. */}
                      <label className="col-form-label fw-semibold">
                        Remarks
                      </label>
                      <CommonInputFields
                        control={control}
                        errors={{}}
                        name="remarks"
                        type="textarea"
                        placeholder="Enter Remarks"
                        rows={3}
                        maxLength={255}
                        noBottomMargin
                        disabled={isIssued}
                        readOnly={isIssued}
                        // The global `textarea.form-control { height: unset
                        // !important }` beats an inline height, so the match
                        // with the attachment box is made with min-height.
                        style={{
                          resize: 'none',
                          ...(attachmentHeight
                            ? { minHeight: attachmentHeight }
                            : {})
                        }}
                      />
                    </div>
                    <div className="col-12 col-lg-6">
                      <label className="col-form-label fw-semibold">
                        Attachment
                      </label>
                      <div ref={attachmentBoxRef}>
                        {isIssued ? (
                          // The issue's own files download from StockIssue/...,
                          // not from the requisition service.
                          <QuotationAttachmentList
                            attachments={issued?.attachments}
                            downloadEndpoint={
                              API.DOWNLOAD_STOCK_ISSUE_ATTACHMENT
                            }
                            nameOnly
                          />
                        ) : (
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

                  <div className="d-flex justify-content-end gap-2 mt-3">
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={goBack}
                      disabled={saving}>
                      Cancel
                    </button>
                    {!isIssued && (
                      <button
                        type="button"
                        className="btn btn-success"
                        onClick={handleSubmit(onSave)}
                        disabled={saving}>
                        {saving ? 'Saving...' : 'Save'}
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default StockRequisitionDetails;
