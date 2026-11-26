import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';

import CommonInputFields from '@accounting/components/common/CommonInputFields';
import amountFormatter from '@accounting/utils/other-text';

import {
  renderAmount,
  renderDate,
  renderQuantity,
  renderStatusBadge
} from '@purchaseInventory/Utils/listRenderers';

import StockIssueProductCell from './StockIssueProductCell';

export const FIELD_COL = 'col-12 col-sm-6 col-lg-4';

export const EMPTY_ITEM = {
  id: null,
  productId: '',
  // UI-only: what the product search box shows / is typing. Never submitted.
  productLabel: '',
  productSearch: '',
  itemCode: '',
  description: '',
  uomId: '',
  uomName: '',
  requestedQty: 1,
  // Read-only, supplied by PrefillFromMr. Shown to the issuer but never
  // submitted — the payload has no `availableQty`.
  availableQty: '',
  issuedQty: 1,
  batchSerial: '',
  warehouseLocationId: '',
  // Carried through from the linked MR line; there is no picker for it.
  mrItemId: null
};

export const EMPTY_VALUES = {
  issueDate: '',
  againstMrId: '',
  fromWarehouseId: '',
  toDepartmentId: '',
  issuedById: '',
  issuedByName: '',
  receivedById: '',
  aircraftReg: '',
  workOrderNo: '',
  remarks: '',
  notes: '',
  files: [],
  items: [EMPTY_ITEM]
};

const iconCenterStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '100%',
  height: '100%'
};

/**
 * Column order/keys mirror the StockIssue/GetAll row exactly. That response
 * resolves `statusName` itself, so no dropdown lookup is needed here and the
 * headings can stay a plain constant.
 */
export const STOCK_ISSUE_LIST_HEADINGS = [
  { label: 'Stock Issue No', key: 'stockIssueNo' },
  { label: 'Issue Date', key: 'issueDate', render: renderDate },
  { label: 'Source', key: 'sourceName' },
  { label: 'Requisition Code', key: 'requisitionCode' },
  { label: 'Department', key: 'departmentName' },
  { label: 'Warehouse', key: 'warehouseName' },
  {
    label: 'Items',
    key: 'itemCount',
    className: 'text-end'
  },
  {
    label: 'Total Issued Qty',
    key: 'totalIssuedQty',
    className: 'text-end',
    render: renderQuantity
  },
  {
    label: 'Total Cost',
    key: 'totalCost',
    className: 'text-end',
    render: renderAmount
  },
  {
    label: 'Status',
    key: 'statusName',
    className: 'text-center',
    render: renderStatusBadge
  },
  { label: 'Journal Entry No', key: 'journalEntryNo' }
];

/**
 * Pending tab - one row per approved stock requisition still to be issued
 * (StockIssue/PendingStockRequisitions).
 */
export const PENDING_REQUISITION_HEADINGS = [
  { label: 'Requisition Code', key: 'requisitionCode' },
  { label: 'Date', key: 'requisitionDate', render: renderDate },
  { label: 'Subject', key: 'subject' },
  { label: 'Department', key: 'departmentName' },
  {
    label: 'Requested By',
    key: 'requestedByName',
    render: (value, item) => item?.requestedByEmployeeName || value || '-'
  },
  { label: 'Required Date', key: 'requiredDate', render: renderDate },
  { label: 'Approved Date', key: 'approvedDate', render: renderDate },
  {
    label: 'Items',
    key: 'items',
    render: (value, item) => {
      const names = (value ?? []).map((line) => line?.productName);
      return names.length
        ? `${item?.itemCount ?? names.length}: ${names.join(', ')}`
        : '-';
    }
  },
  {
    label: 'Total Requested Qty',
    key: 'totalRequestedQty',
    className: 'text-end',
    render: renderQuantity
  },
  {
    label: 'Attachments',
    key: 'requisitionAttachments',
    className: 'text-end',
    render: (value) => value?.length || 0
  },
  {
    label: 'Issue Status',
    key: 'issueStatusName',
    className: 'text-center',
    render: (value) => (
      <span className="badge bg-secondary">{value ?? '-'}</span>
    )
  }
];

/** PDF column headers — same order as the table. */
export const STOCK_ISSUE_PDF_HEADER = [
  'Stock Issue No',
  'Issue Date',
  'Source',
  'Requisition',
  'Department',
  'Warehouse',
  'Items',
  'Issued Qty',
  'Total Cost',
  'Status',
  'Journal Entry'
];

// A4 landscape usable width is ~762pt. Fixed widths for the short columns; the
// '*' columns share the rest. pdfMake accepts a plain '*' only.
export const STOCK_ISSUE_PDF_COLUMN_WIDTHS = [
  55,
  45,
  45,
  55,
  '*',
  '*',
  25,
  40,
  45,
  35,
  '*'
];

/** One PDF body row, in STOCK_ISSUE_PDF_HEADER order. */
export const toStockIssuePdfRow = (item) => [
  item?.stockIssueNo ?? '',
  renderDate(item?.issueDate),
  item?.sourceName ?? '',
  item?.requisitionCode ?? '',
  item?.departmentName ?? '',
  item?.warehouseName ?? '',
  item?.itemCount ?? 0,
  renderQuantity(item?.totalIssuedQty),
  amountFormatter(item?.totalCost ?? 0),
  item?.statusName ?? '',
  item?.journalEntryNo ?? ''
];

/**
 * Excel column defs. Columns with a numeric `format` are flagged for
 * string->number coercion before export — the API sends amounts as strings
 * ("1000.00000") and ExcelJS would otherwise write text.
 */
export const STOCK_ISSUE_EXCEL_COLUMNS = [
  { key: 'stockIssueNo', label: 'Stock Issue No', width: 20 },
  { key: 'issueDate', label: 'Issue Date', width: 16 },
  { key: 'sourceName', label: 'Source', width: 14 },
  { key: 'requisitionCode', label: 'Requisition Code', width: 22 },
  { key: 'departmentName', label: 'Department', width: 22 },
  { key: 'warehouseName', label: 'Warehouse', width: 22 },
  { key: 'itemCount', label: 'Items', width: 8 },
  {
    key: 'totalIssuedQty',
    label: 'Total Issued Qty',
    format: '#,##0.00',
    width: 16
  },
  {
    key: 'totalCost',
    label: 'Total Cost',
    format: '#,##0.00',
    width: 16
  },
  { key: 'statusName', label: 'Status', width: 14 },
  { key: 'journalEntryNo', label: 'Journal Entry No', width: 26 }
];

// StockIssueSource: only 1 is named by the API data ("Requisition"); the
// swagger lists 2 and 3 without names.
export const STOCK_ISSUE_SOURCE_OPTIONS = [
  { name: 'Requisition', value: 1 },
  { name: 'Source 2', value: 2 },
  { name: 'Source 3', value: 3 }
];

/**
 * Filters of both tabs (PendingStockRequisitions / IssuedStockIssues):
 * Search, DepartmentId, WarehouseId, FromDate, ToDate - plus Source, which
 * only the Issued endpoint takes.
 */
export const getStockIssueSearchFields = ({
  warehouseOptions = [],
  departmentOptions = [],
  showSource = false
}) => [
  {
    label: 'Search',
    name: 'search',
    type: 'text',
    placeholder: 'Search'
  },
  {
    label: 'Department',
    name: 'departmentId',
    type: 'dropdown',
    options: departmentOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select Department',
    isSearchable: true
  },
  {
    label: 'Warehouse',
    name: 'warehouseId',
    type: 'dropdown',
    options: warehouseOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select Warehouse',
    isSearchable: true
  },
  // Source filter hidden for now (only value 1 is named by the API); uncomment
  // to bring it back on the Issued tab.
  // ...(showSource
  //   ? [
  //       {
  //         label: 'Source',
  //         name: 'source',
  //         type: 'dropdown',
  //         options: STOCK_ISSUE_SOURCE_OPTIONS,
  //         dataLabel: 'name',
  //         dataValue: 'value',
  //         placeholder: 'Select Source'
  //       }
  //     ]
  //   : []),
  {
    label: 'From Date',
    name: 'fromDate',
    type: 'datePicker'
  },
  {
    label: 'To Date',
    name: 'toDate',
    type: 'datePicker'
  }
];

export const getHeaderFields = ({
  warehouseOptions = [],
  departmentOptions = [],
  requisitionOptions = [],
  employeeOptions = [],
  isEmployeeDisabled = false,
  onMrChange,
  onDepartmentChange
}) => [
  // `stockIssueNo` has no field here — the backend generates it. The payload still
  // carries the key (as null); the list column shows the generated value.
  {
    label: 'Issue Date',
    name: 'issueDate',
    type: 'datePicker',
    required: true
  },
  // Hidden for now (Against MR); uncomment to bring it back.
  // {
  //   // MrDropdown serves { id, mrNo, mrDate, departmentName, issuingWarehouseId }
  //   // — labelled by `mrNo`.
  //   label: 'Against MR',
  //   name: 'againstMrId',
  //   type: 'searchableDropdown',
  //   options: requisitionOptions,
  //   labelKey: 'mrNo',
  //   valueKey: 'id',
  //   isClearable: true,
  //   placeholder: 'Select Requisition',
  //   // Optional: an issue can be raised without a material requisition.
  //   onChangeHandler: onMrChange
  // },
  {
    label: 'From Warehouse',
    name: 'fromWarehouseId',
    type: 'searchableDropdown',
    options: warehouseOptions,
    labelKey: 'name',
    valueKey: 'id',
    isClearable: true,
    placeholder: 'Select From Warehouse',
    required: true
  },
  {
    label: 'To Department',
    name: 'toDepartmentId',
    type: 'searchableDropdown',
    options: departmentOptions,
    labelKey: 'name',
    valueKey: 'id',
    isClearable: true,
    placeholder: 'Select To Department',
    // The employee list depends on the department, so a stale pick is dropped.
    onChangeHandler: onDepartmentChange
  },
  {
    // The logged-in user, shown read-only. Only the name lives in the form;
    // the id is taken from the user context on submit.
    label: 'Issued By',
    name: 'issuedByName',
    type: 'text',
    disabled: true
  },
  {
    label: 'Received By',
    name: 'receivedById',
    type: 'searchableDropdown',
    options: employeeOptions,
    labelKey: 'displayLabel',
    valueKey: 'employeeId',
    isClearable: true,
    // Stays locked until a To Department is picked.
    disabled: isEmployeeDisabled,
    placeholder: 'Select Employee'
  },
  {
    label: 'Aircraft Reg',
    name: 'aircraftReg',
    type: 'text',
    placeholder: 'Enter Aircraft Reg'
  },
  {
    label: 'Work Order No',
    name: 'workOrderNo',
    type: 'text',
    placeholder: 'Enter Work Order No'
  },
  {
    label: 'Remarks',
    name: 'remarks',
    type: 'textarea',
    placeholder: 'Enter Remarks',
    rows: 2,
    maxLength: 255,
    fullWidth: true
  },
  {
    label: 'Notes',
    name: 'notes',
    type: 'textarea',
    placeholder: 'Enter Notes',
    rows: 2,
    maxLength: 500,
    fullWidth: true
  }
];

export const getItemHeadings = ({
  control,
  errors,
  productOptions,
  warehouseLocationOptions,
  getRowIndex,
  setValue,
  disabled
}) => [
  {
    label: 'Product',
    key: 'productId',
    style: { minWidth: '200px' },
    render: (_value, row) => (
      <StockIssueProductCell
        control={control}
        index={getRowIndex(row)}
        errors={errors}
        setValue={setValue}
        productOptions={productOptions}
        disabled={disabled}
      />
    )
  },
  {
    label: 'Item Code',
    key: 'itemCode',
    style: { minWidth: '130px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="text"
        name={`items.${getRowIndex(row)}.itemCode`}
        nestedData
        noBottomMargin
        disabled={disabled}
      />
    )
  },
  {
    label: 'Description',
    key: 'description',
    style: { minWidth: '180px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="text"
        name={`items.${getRowIndex(row)}.description`}
        nestedData
        noBottomMargin
        disabled={disabled}
      />
    )
  },
  {
    label: 'UOM',
    key: 'uomName',
    style: { minWidth: '110px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="text"
        name={`items.${getRowIndex(row)}.uomName`}
        nestedData
        noBottomMargin
        disabled={disabled}
      />
    )
  },
  {
    label: 'Requested Qty',
    key: 'requestedQty',
    style: { minWidth: '150px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="quantityStepper"
        name={`items.${getRowIndex(row)}.requestedQty`}
        min={1}
        allowDecimal
        nestedData
        noBottomMargin
        disabled={disabled}
      />
    )
  },
  {
    // Stock on hand: from Product/Search (needs a From Warehouse) or
    // PrefillFromMr. Display only - never editable, never submitted.
    label: 'Available Qty',
    key: 'availableQty',
    style: { minWidth: '110px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="text"
        name={`items.${getRowIndex(row)}.availableQty`}
        nestedData
        noBottomMargin
        disabled
        readOnly
      />
    )
  },
  {
    label: 'Issued Qty',
    key: 'issuedQty',
    style: { minWidth: '150px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="quantityStepper"
        name={`items.${getRowIndex(row)}.issuedQty`}
        min={1}
        allowDecimal
        nestedData
        noBottomMargin
        disabled={disabled}
      />
    )
  },
  {
    label: 'Batch / Serial',
    key: 'batchSerial',
    style: { minWidth: '140px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="text"
        name={`items.${getRowIndex(row)}.batchSerial`}
        nestedData
        noBottomMargin
        disabled={disabled}
      />
    )
  },
  {
    label: 'Location',
    key: 'warehouseLocationId',
    style: { minWidth: '170px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="searchableDropdown"
        name={`items.${getRowIndex(row)}.warehouseLocationId`}
        options={warehouseLocationOptions}
        labelKey="name"
        valueKey="id"
        placeholder="Select Location"
        isClearable
        nestedData
        noBottomMargin
        disabled={disabled}
        readOnly={disabled}
      />
    )
  }
];

export const getItemActionIcons = ({ append, remove, getRowIndex, fields }) => [
  {
    icon: (
      <span style={iconCenterStyle}>
        <MdAddCircle size={16} color="white" />
      </span>
    ),
    handler: () => append(EMPTY_ITEM),
    bgColor: 'btn-success',
    tooltip: 'Add'
  },
  {
    icon: (
      <span style={iconCenterStyle}>
        <MdRemoveCircle size={16} color="white" />
      </span>
    ),
    handler: (row) => remove(getRowIndex(row)),
    bgColor: 'btn-danger',
    tooltip: 'Remove',
    disableHandler: () => fields.length < 2
  }
];
