import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';

import CommonInputFields from '@accounting/components/common/CommonInputFields';
import {
  allowOnlyNumber,
  handleDecimalInputs
} from '@accounting/utils/commonFunc';
import amountFormatter from '@accounting/utils/other-text';

import { applyProductToRow } from '@purchaseInventory/Utils/documentFormHelpers';
import {
  renderAmount,
  renderDate,
  renderQuantity
} from '@purchaseInventory/Utils/listRenderers';

export const FIELD_COL = 'col-12 col-sm-6 col-lg-4';

export const EMPTY_ITEM = {
  id: null,
  productId: '',
  itemCode: '',
  description: '',
  uomId: '',
  uomName: '',
  orderedQty: 0,
  receivedQty: 1,
  acceptedQty: 1,
  unitRate: '',
  batchSerial: '',
  bin: '',
  warehouseLocationId: '',
  // Carried through from the linked LPO line; there is no picker for it.
  lpoItemId: null
};

export const EMPTY_VALUES = {
  receiveDate: '',
  lpoId: '',
  lpoNo: '',
  vendorId: '',
  vendorInvoiceNo: '',
  invoiceDate: '',
  challanNo: '',
  receivingWarehouseId: '',
  qaById: '',
  remarks: '',
  notes: '',
  files: [],
  items: [EMPTY_ITEM]
};

/**
 * Receive Date is always today - a factory, not a frozen constant, so a
 * tab left open across midnight (or a Clear reset later in the session)
 * still seeds the date the button/mount actually happened, not the date
 * the module was first imported.
 */
export const buildGrnEmptyValues = () => ({
  ...EMPTY_VALUES,
  receiveDate: new Date()
});

const iconCenterStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '100%',
  height: '100%'
};

/**
 * Column keys mirror the GoodsReceiptNote/GetAll row. That response resolves
 * `statusName` itself, so no dropdown lookup is needed here.
 */
const renderGrnStatus = (value, item) => {
  const status = item?.statusName ?? value;
  const tone =
    String(status ?? '').toLowerCase() === 'posted'
      ? 'bg-success'
      : 'bg-secondary';
  return <span className={`badge ${tone}`}>{status ?? '-'}</span>;
};

export const GRN_LIST_HEADINGS = [
  { label: 'GRN No', key: 'grnNo' },
  { label: 'Receive Date', key: 'receiveDate', render: renderDate },
  { label: 'LPO No', key: 'lpoNo' },
  { label: 'Vendor', key: 'vendorName' },
  { label: 'Challan No', key: 'challanNo' },
  { label: 'Branch', key: 'branchName' },
  { label: 'Receiving Warehouse', key: 'receivingWarehouseName' },
  {
    label: 'Accepted Qty',
    key: 'acceptedQty',
    className: 'text-end',
    render: renderQuantity
  },
  {
    label: 'Rejected Qty',
    key: 'rejectedQty',
    className: 'text-end',
    render: renderQuantity
  },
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
    render: renderGrnStatus
  },
  // Populated once the GRN is posted; null while it is still a draft.
  { label: 'Journal Entry No', key: 'journalEntryNo' }
];

export const getGrnSearchFields = ({
  warehouseOptions = [],
  vendorOptions = [],
  lpoOptions = [],
  statusOptions = []
}) => [
  {
    label: 'Search',
    name: 'search',
    type: 'text',
    placeholder: 'Search'
  },
  {
    label: 'Vendor',
    name: 'vendorId',
    type: 'dropdown',
    options: vendorOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select Vendor',
    isSearchable: true
  },
  {
    // LpoDropdown serves { id, poNo, supplierId } - labelled by `poNo`.
    label: 'PO',
    name: 'lpoId',
    type: 'dropdown',
    options: lpoOptions,
    dataLabel: 'poNo',
    dataValue: 'id',
    placeholder: 'Select PO',
    isSearchable: true
  },
  {
    label: 'Receiving Warehouse',
    name: 'receivingWarehouseId',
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
  vendorOptions = [],
  warehouseOptions = [],
  lpoOptions = [],
  qaByOptions = [],
  vendorDisabled = false,
  warehouseDisabled = false,
  onLpoChange,
  onReceivingWarehouseChange
}) => [
  // `mrrNo` has no field here — the backend generates it. The payload still
  // carries the key (as null); the list column shows the generated value.
  {
    // Always today - never user-editable, see buildGrnEmptyValues.
    label: 'Receive Date',
    name: 'receiveDate',
    type: 'datePicker',
    required: true,
    disabled: true
  },
  {
    // LpoDropdown serves { id, poNo, supplierId } — labelled by `poNo`.
    label: 'PO',
    name: 'lpoId',
    type: 'searchableDropdown',
    options: lpoOptions,
    labelKey: 'poNo',
    valueKey: 'id',
    isClearable: true,
    placeholder: 'Select PO',
    required: true,
    onChangeHandler: onLpoChange
  },
  // {
  //   label: 'LPO No',
  //   name: 'lpoNo',
  //   type: 'text',
  //   placeholder: 'LPO No',
  //   disabled: true
  // },
  {
    label: 'Vendor',
    name: 'vendorId',
    type: 'searchableDropdown',
    options: vendorOptions,
    labelKey: 'name',
    valueKey: 'id',
    isClearable: true,
    placeholder: 'Select Vendor',
    required: true,
    // Locked while a PO is selected - the PO decides the vendor.
    disabled: vendorDisabled
  },
  {
    // Scopes the per-row Bin dropdown — changing it invalidates any bin already
    // picked, so the handler clears them.
    label: 'Receiving Warehouse',
    name: 'receivingWarehouseId',
    type: 'searchableDropdown',
    options: warehouseOptions,
    labelKey: 'name',
    valueKey: 'id',
    isClearable: true,
    placeholder: 'Select Receiving Warehouse',
    required: true,
    // Locked when the selected PO supplied it.
    disabled: warehouseDisabled,
    onChangeHandler: onReceivingWarehouseChange
  },
  {
    label: 'Vendor Invoice No',
    name: 'vendorInvoiceNo',
    type: 'text',
    placeholder: 'Enter Vendor Invoice No'
  },
  {
    label: 'Invoice Date',
    name: 'invoiceDate',
    type: 'datePicker'
  },
  {
    label: 'Challan No',
    name: 'challanNo',
    type: 'text',
    placeholder: 'Enter Challan No'
  },
  {
    label: 'QA By',
    name: 'qaById',
    type: 'searchableDropdown',
    options: qaByOptions,
    labelKey: 'name',
    valueKey: 'id',
    isClearable: true,
    placeholder: 'Select QA By',
    required: true
  }
];

export const getItemHeadings = ({
  control,
  errors,
  productOptions,
  warehouseLocationOptions,
  getRowIndex,
  getItemValue,
  setValue,
  disabled,
  // Bins are fetched per receiving warehouse, so the column stays inert until
  // one is chosen — otherwise the list is empty with no explanation.
  hasReceivingWarehouse = false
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
          // The rows come from the PO, so the product is never editable.
          disabled
          // react-select gates on `readOnly` here, not `disabled`.
          readOnly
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
    style: { minWidth: '170px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="text"
        name={`items.${getRowIndex(row)}.description`}
        nestedData
        disabled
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
    // Ordered Qty comes from the LPO; always read-only.
    label: 'Ordered Qty',
    key: 'orderedQty',
    style: { minWidth: '150px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="quantityStepper"
        name={`items.${getRowIndex(row)}.orderedQty`}
        min={0}
        allowDecimal
        nestedData
        disabled
      />
    )
  },
  {
    label: 'Received Qty',
    key: 'receivedQty',
    style: { minWidth: '150px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="quantityStepper"
        name={`items.${getRowIndex(row)}.receivedQty`}
        min={1}
        allowDecimal
        nestedData
        disabled={disabled}
      />
    )
  },
  {
    label: 'Accepted Qty',
    key: 'acceptedQty',
    style: { minWidth: '150px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="quantityStepper"
        name={`items.${getRowIndex(row)}.acceptedQty`}
        min={1}
        allowDecimal
        nestedData
        disabled={disabled}
      />
    )
  },
  {
    label: 'Unit Rate',
    key: 'unitRate',
    style: { minWidth: '110px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="number"
        name={`items.${getRowIndex(row)}.unitRate`}
        placeholder="0.00"
        onKeyPress={allowOnlyNumber}
        onChangeCustom={handleDecimalInputs}
        nestedData
        disabled
      />
    )
  },
  {
    // Display only — the payload carries no line total.
    label: 'Value',
    key: 'lineValue',
    className: 'text-end',
    render: (_value, row) => amountFormatter(getItemValue(getRowIndex(row)))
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
    // Free text. The Add schema has no text field for a bin (only a location
    // id), so this value is not part of the payload.
    label: 'Bin',
    key: 'bin',
    style: { minWidth: '140px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="text"
        name={`items.${getRowIndex(row)}.bin`}
        placeholder="Enter Bin"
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
