import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';

import CommonInputFields from '@accounting/components/common/CommonInputFields';
import {
  allowOnlyNumber,
  handleDecimalInputs
} from '@accounting/utils/commonFunc';
import amountFormatter from '@accounting/utils/other-text';

import {
  renderDate,
  renderStatusBadge
} from '@purchaseInventory/Utils/listRenderers';

// Placeholder options — no StatusDropdown endpoint exists for Stock
// Adjustment yet (unlike Stock Requisition/Stock Issue/GRN, which each have
// one). Swap this for a real useGET(API.STATUS_DROPDOWN_STOCK_ADJUSTMENT, ...)
// once the backend adds it. Values are numeric to match the API's own
// `status` field (1 = Draft, 2 = Posted).
export const STOCK_ADJUSTMENT_STATUS_OPTIONS = [
  { name: 'Draft', value: 1 },
  { name: 'Posted', value: 2 }
];

/**
 * Column order/keys mirror the StockAdjustment/GetAll row exactly (confirmed
 * against a real response) — same shape/style as STOCK_REQUISITION_LIST_HEADINGS
 * and GRN_LIST_HEADINGS.
 */
export const STOCK_ADJUSTMENT_LIST_HEADINGS = [
  { label: 'Reference No', key: 'referenceNo' },
  { label: 'Adjustment Date', key: 'adjustmentDate', render: renderDate },
  { label: 'Reason', key: 'reason' },
  { label: 'Remarks', key: 'remarks' },
  {
    label: 'Status',
    key: 'statusName',
    className: 'text-center',
    render: renderStatusBadge
  },
  { label: 'Created By', key: 'createdByName' },
  { label: 'Posted Date', key: 'postedDate', render: renderDate },
  { label: 'Posted By', key: 'postedByName' },
  { label: 'Journal Entry No', key: 'journalEntryNo' }
];

export const getStockAdjustmentSearchFields = ({ statusOptions = [] } = {}) => [
  {
    label: 'From Date',
    name: 'fromDate',
    type: 'datePicker'
  },
  {
    label: 'To Date',
    name: 'toDate',
    type: 'datePicker'
  },
  {
    label: 'Status',
    name: 'status',
    type: 'dropdown',
    options: statusOptions,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'Select Status'
  }
];

export const EMPTY_ITEM = {
  id: null,
  productId: '',
  warehouseId: '',
  adjustmentType: '',
  quantity: 1,
  unitCost: 0,
  remarks: ''
};

export const EMPTY_VALUES = {
  adjustmentDate: '',
  reason: '',
  remarks: '',
  items: [EMPTY_ITEM]
};

/**
 * Adjustment Date is always today — never editable — so it's a factory
 * (called at mount/Clear time), not a frozen module-level Date, same reason
 * as buildGrnEmptyValues/buildEmptyValues in the other document forms.
 */
export const buildStockAdjustmentEmptyValues = () => ({
  ...EMPTY_VALUES,
  adjustmentDate: new Date()
});

const iconCenterStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '100%',
  height: '100%'
};

export const getHeaderFields = () => [
  {
    // Always today - never user-editable.
    label: 'Adjustment Date',
    name: 'adjustmentDate',
    type: 'datePicker',
    required: true,
    disabled: true
  },
  {
    label: 'Reason',
    name: 'reason',
    type: 'text',
    placeholder: 'Enter Reason'
  },
  {
    label: 'Remarks',
    name: 'remarks',
    type: 'textarea',
    placeholder: 'Enter Remarks',
    rows: 2,
    maxLength: 255,
    fullWidth: true
  }
];

// Adjustment Type dropdown value — see the AdjustmentTypeDropdown response.
const ADJUSTMENT_TYPE_DECREASE = 2;

export const getItemHeadings = ({
  control,
  errors,
  productOptions,
  warehouseOptions,
  adjustmentTypeOptions,
  getRowIndex,
  getItemValue,
  watchedItems,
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
        />
      );
    }
  },
  {
    label: 'Warehouse',
    key: 'warehouseId',
    style: { minWidth: '180px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="searchableDropdown"
        name={`items.${getRowIndex(row)}.warehouseId`}
        options={warehouseOptions}
        labelKey="name"
        valueKey="id"
        placeholder="Select Warehouse"
        required
        isClearable
        nestedData
        disabled={disabled}
        readOnly={disabled}
      />
    )
  },
  {
    label: 'Adjustment Type',
    key: 'adjustmentType',
    style: { minWidth: '160px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="searchableDropdown"
        name={`items.${getRowIndex(row)}.adjustmentType`}
        options={adjustmentTypeOptions}
        labelKey="name"
        valueKey="value"
        placeholder="Select Type"
        required
        isClearable
        nestedData
        disabled={disabled}
        readOnly={disabled}
      />
    )
  },
  {
    label: 'Quantity',
    key: 'quantity',
    style: { minWidth: '150px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="quantityStepper"
        name={`items.${getRowIndex(row)}.quantity`}
        min={1}
        allowDecimal
        nestedData
        disabled={disabled}
      />
    )
  },
  {
    // No cost is entered for a Decrease adjustment - there is nothing being
    // valued in, only removed.
    label: 'Unit Cost',
    key: 'unitCost',
    style: { minWidth: '120px' },
    render: (_value, row) => {
      const index = getRowIndex(row);
      const isDecrease =
        Number(watchedItems?.[index]?.adjustmentType) ===
        ADJUSTMENT_TYPE_DECREASE;

      return (
        <CommonInputFields
          control={control}
          errors={errors}
          type="number"
          name={`items.${index}.unitCost`}
          placeholder="0.00"
          onKeyPress={allowOnlyNumber}
          onChangeCustom={handleDecimalInputs}
          nestedData
          disabled={disabled || isDecrease}
        />
      );
    }
  },
  {
    // Display only — the payload carries no line total.
    label: 'Value',
    key: 'lineValue',
    className: 'text-end',
    render: (_value, row) => amountFormatter(getItemValue(getRowIndex(row)))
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
