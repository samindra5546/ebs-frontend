import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';

import CommonInputFields from '@accounting/components/common/CommonInputFields';
import amountFormatter from '@accounting/utils/other-text';

import { applyProductToRow } from '@purchaseInventory/Utils/documentFormHelpers';
import {
  renderAmount,
  renderDate,
  renderQuantity,
  renderStatusBadge
} from '@purchaseInventory/Utils/listRenderers';

export const FIELD_COL = 'col-12 col-sm-6 col-lg-4';

export const EMPTY_ITEM = {
  id: null,
  productId: '',
  itemCode: '',
  description: '',
  uomId: '',
  uomName: '',
  requestedQty: 0,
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
 * Column order/keys mirror the MaterialIssue/GetAll row exactly. That response
 * resolves `statusName` itself, so no dropdown lookup is needed here and the
 * headings can stay a plain constant.
 */
export const STOCK_ISSUE_LIST_HEADINGS = [
  { label: 'MI No', key: 'miNo' },
  { label: 'Issue Date', key: 'issueDate', render: renderDate },
  { label: 'Against MR', key: 'mrNo' },
  { label: 'From Warehouse', key: 'fromWarehouseName' },
  { label: 'To Department', key: 'toDepartmentName' },
  {
    label: 'Total Amount',
    key: 'totalAmount',
    className: 'text-end',
    render: renderAmount
  },
  {
    label: 'Status',
    key: 'statusName',
    className: 'text-center',
    render: renderStatusBadge
  }
];

/**
 * Pending tab - one row per approved stock requisition still to be issued
 * (MaterialIssue/PendingStockRequisitions).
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
  'MI No',
  'Issue Date',
  'Against MR',
  'From Warehouse',
  'To Department',
  'Total Amount',
  'Status'
];

// A4 landscape usable width is ~762pt. The two name columns carry the
// unpredictable content, so they take the '*' share; the rest are fixed.
// pdfMake accepts a plain '*' only — never a weighted '2*'.
export const STOCK_ISSUE_PDF_COLUMN_WIDTHS = [80, 70, 90, '*', '*', 70, 60];

/** One PDF body row, in STOCK_ISSUE_PDF_HEADER order. */
export const toStockIssuePdfRow = (item) => [
  item?.miNo ?? '',
  renderDate(item?.issueDate),
  item?.mrNo ?? '',
  item?.fromWarehouseName ?? '',
  item?.toDepartmentName ?? '',
  amountFormatter(item?.totalAmount ?? 0),
  item?.statusName ?? ''
];

/**
 * Excel column defs. `totalAmount` carries a numeric `format`, which is also
 * what flags it for string->number coercion before export — the API sends
 * amounts as strings ("2500.00") and ExcelJS would otherwise write text.
 */
export const STOCK_ISSUE_EXCEL_COLUMNS = [
  { key: 'miNo', label: 'MI No', width: 18 },
  { key: 'issueDate', label: 'Issue Date', width: 16 },
  { key: 'mrNo', label: 'Against MR', width: 20 },
  { key: 'fromWarehouseName', label: 'From Warehouse', width: 24 },
  { key: 'toDepartmentName', label: 'To Department', width: 22 },
  {
    key: 'totalAmount',
    label: 'Total Amount',
    format: '#,##0.00',
    width: 16
  },
  { key: 'statusName', label: 'Status', width: 14 }
];

export const getStockIssueSearchFields = ({
  warehouseOptions = [],
  departmentOptions = [],
  requisitionOptions = [],
  statusOptions = []
}) => [
  {
    label: 'Search',
    name: 'search',
    type: 'text',
    placeholder: 'Search'
  },
  {
    // MrDropdown serves { id, mrNo, mrDate, departmentName, issuingWarehouseId }
    // — labelled by `mrNo`.
    label: 'Against MR',
    name: 'againstMrId',
    type: 'dropdown',
    options: requisitionOptions,
    dataLabel: 'mrNo',
    dataValue: 'id',
    placeholder: 'Select Requisition',
    isSearchable: true
  },
  {
    label: 'From Warehouse',
    name: 'fromWarehouseId',
    type: 'dropdown',
    options: warehouseOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select Warehouse',
    isSearchable: true
  },
  {
    label: 'To Department',
    name: 'toDepartmentId',
    type: 'dropdown',
    options: departmentOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select Department',
    isSearchable: true
  },
  {
    label: 'Status',
    name: 'status',
    type: 'dropdown',
    options: statusOptions,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'Select Status'
  },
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
  onMrChange
}) => [
  // `miNo` has no field here — the backend generates it. The payload still
  // carries the key (as null); the list column shows the generated value.
  {
    label: 'Issue Date',
    name: 'issueDate',
    type: 'datePicker',
    required: true
  },
  {
    // MrDropdown serves { id, mrNo, mrDate, departmentName, issuingWarehouseId }
    // — labelled by `mrNo`.
    label: 'Against MR',
    name: 'againstMrId',
    type: 'searchableDropdown',
    options: requisitionOptions,
    labelKey: 'mrNo',
    valueKey: 'id',
    isClearable: true,
    placeholder: 'Select Requisition',
    // Optional: an issue can be raised without a material requisition.
    onChangeHandler: onMrChange
  },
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
    placeholder: 'Select To Department'
  },
  {
    label: 'Issued By',
    name: 'issuedById',
    type: 'searchableDropdown',
    options: employeeOptions,
    labelKey: 'displayLabel',
    valueKey: 'employeeId',
    isClearable: true,
    placeholder: 'Select Employee'
  },
  {
    label: 'Received By',
    name: 'receivedById',
    type: 'searchableDropdown',
    options: employeeOptions,
    labelKey: 'displayLabel',
    valueKey: 'employeeId',
    isClearable: true,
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
    render: (_value, row) => {
      const index = getRowIndex(row);
      return (
        <CommonInputFields
          control={control}
          errors={errors}
          type="searchableDropdown"
          name={`items.${index}.productId`}
          options={productOptions}
          labelKey="productName"
          valueKey="id"
          placeholder="Select Product"
          required
          isClearable
          nestedData
          disabled={disabled}
          // react-select gates on `readOnly` here, not `disabled`.
          readOnly={disabled}
          onChangeHandler={(option) =>
            applyProductToRow({ setValue, rowPath: `items.${index}`, option })
          }
        />
      );
    }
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
        disabled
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
        disabled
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
        min={0}
        allowDecimal
        nestedData
        disabled
      />
    )
  },
  {
    // Stock on hand, from PrefillFromMr. Display only — blank on manually
    // added rows, since nothing else supplies it.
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
        disabled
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
