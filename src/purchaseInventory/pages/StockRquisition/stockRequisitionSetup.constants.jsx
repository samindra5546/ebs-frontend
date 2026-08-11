import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';

import CommonInputFields from '@accounting/components/common/CommonInputFields';

import { applyProductToRow } from '@purchaseInventory/Utils/documentFormHelpers';
import {
  renderDate,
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
  requestedQty: 1,
  remarks: ''
};

export const EMPTY_VALUES = {
  mrDate: '',
  requestedBy: '',
  departmentId: '',
  issuingWarehouseId: '',
  requiredBy: '',
  priority: '',
  purpose: '',
  remarks: '',
  notes: '',
  items: [EMPTY_ITEM]
};

/**
 * MR Date is always today — never editable — so it's a factory (called at
 * mount/Clear time), not a frozen module-level Date, so a tab left open
 * across midnight still gets the correct day. See buildInitialValues-style
 * builders in the GLmodule voucher forms for the same pattern.
 */
export const buildEmptyValues = () => ({ ...EMPTY_VALUES, mrDate: new Date() });

const iconCenterStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '100%',
  height: '100%'
};

/**
 * Column order/keys mirror the MaterialRequisition/GetAll row exactly. That
 * response resolves `priorityName`/`statusName` itself, so no dropdown lookup
 * is needed here and the headings can stay a plain constant.
 */
export const STOCK_REQUISITION_LIST_HEADINGS = [
  { label: 'MR No', key: 'mrNo' },
  { label: 'MR Date', key: 'mrDate', render: renderDate },
  { label: 'Department', key: 'departmentName' },
  { label: 'Issuing Warehouse', key: 'issuingWarehouseName' },
  { label: 'Requested By', key: 'requestedBy' },
  { label: 'Required By', key: 'requiredBy', render: renderDate },
  { label: 'Purpose', key: 'purpose' },
  { label: 'Priority', key: 'priorityName', className: 'text-center' },
  {
    label: 'Status',
    key: 'statusName',
    className: 'text-center',
    render: renderStatusBadge
  }
];

export const getStockRequisitionSearchFields = ({
  warehouseOptions = [],
  priorityOptions = [],
  statusOptions = []
}) => [
  {
    label: 'Search',
    name: 'search',
    type: 'text',
    placeholder: 'Search'
  },
  {
    label: 'Issuing Warehouse',
    name: 'issuingWarehouseId',
    type: 'dropdown',
    options: warehouseOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select Warehouse',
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
    label: 'Priority',
    name: 'priority',
    type: 'dropdown',
    options: priorityOptions,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'Select Priority'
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
  departmentOptions = [],
  warehouseOptions = [],
  priorityOptions = []
}) => [
  // `mrNo` has no field here — the backend generates it. The payload still
  // carries the key (as null); the list column shows the generated value.
  {
    // Always today, always locked — see `buildEmptyValues`.
    label: 'MR Date',
    name: 'mrDate',
    type: 'datePicker',
    required: true,
    disabled: true
  },
  {
    label: 'Required By',
    name: 'requiredBy',
    type: 'datePicker'
  },
  {
    label: 'Issuing Warehouse',
    name: 'issuingWarehouseId',
    type: 'searchableDropdown',
    options: warehouseOptions,
    labelKey: 'name',
    valueKey: 'id',
    isClearable: true,
    placeholder: 'Select Issuing Warehouse',
    required: true
  },
  {
    label: 'Department',
    name: 'departmentId',
    type: 'searchableDropdown',
    options: departmentOptions,
    labelKey: 'name',
    valueKey: 'id',
    isClearable: true,
    placeholder: 'Select Department',
    required: true
  },
  {
    label: 'Requested By',
    name: 'requestedBy',
    type: 'text',
    placeholder: 'Enter Requested By'
  },
  {
    // Enum dropdown — keyed by `value`, not `id` like the entity dropdowns.
    label: 'Priority',
    name: 'priority',
    type: 'searchableDropdown',
    options: priorityOptions,
    labelKey: 'name',
    valueKey: 'value',
    isClearable: true,
    placeholder: 'Select Priority',
    required: true
  },
  {
    label: 'Purpose',
    name: 'purpose',
    type: 'text',
    placeholder: 'Enter Purpose'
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
    style: { minWidth: '120px' },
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
        min={1}
        allowDecimal
        nestedData
        disabled={disabled}
      />
    )
  },
  {
    label: 'Remarks',
    key: 'remarks',
    style: { minWidth: '160px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="text"
        name={`items.${getRowIndex(row)}.remarks`}
        nestedData
        disabled={disabled}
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
