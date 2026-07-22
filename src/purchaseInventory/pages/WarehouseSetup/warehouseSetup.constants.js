export const FIELD_COL = 'col-12 col-sm-6 col-lg-4';

export const EMPTY_VALUES = {
  code: '',
  name: '',
  warehouseType: '',
  branchId: '',
  inCharge: '',
  phone: '',
  address: '',
  // linkedGlAccount: '',
  status: '',
  remarks: ''
};

export const WAREHOUSE_LIST_HEADINGS = [
  { label: 'Warehouse Code', key: 'code' },
  { label: 'Warehouse Name', key: 'name' },
  { label: 'Warehouse Type', key: 'warehouseTypeName' },
  { label: 'Branch / Station', key: 'branchName' },
  { label: 'In-charge', key: 'inCharge' },
  { label: 'Phone', key: 'phone' },
  { label: 'Status', key: 'statusName', className: 'text-center' }
];

export const getWarehouseSearchFields = ({
  branchOptions,
  warehouseTypeOptions,
  statusOptions
}) => [
  {
    label: 'Search',
    name: 'Search',
    type: 'text',
    placeholder: 'Search by code or name'
  },
  {
    label: 'Branch / Station',
    name: 'BranchId',
    type: 'dropdown',
    options: branchOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select Branch / Station'
  },
  {
    label: 'Warehouse Type',
    name: 'WarehouseType',
    type: 'dropdown',
    options: warehouseTypeOptions,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'Select Warehouse Type'
  },
  {
    label: 'Status',
    name: 'Status',
    type: 'dropdown',
    options: statusOptions,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'Select Status'
  }
];

export const getWarehouseInfoFields = ({
  branchOptions,
  warehouseTypeOptions,
  statusOptions,
  // glCodeOptions,
  disabled = false
}) => [
  {
    label: 'Warehouse Code',
    name: 'code',
    type: 'text',
    placeholder: 'Enter Warehouse Code',
    required: true
  },
  {
    label: 'Warehouse Name',
    name: 'name',
    type: 'text',
    placeholder: 'Enter Warehouse Name',
    required: true
  },
  {
    label: 'Warehouse Type',
    name: 'warehouseType',
    type: 'dropdown',
    options: warehouseTypeOptions,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'Select Warehouse Type',
    required: true,
    disabled
  },
  {
    label: 'Branch / Station',
    name: 'branchId',
    type: 'dropdown',
    options: branchOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select Branch / Station',
    required: true,
    disabled
  },
  {
    label: 'In-charge / Custodian',
    name: 'inCharge',
    type: 'text',
    placeholder: 'Enter In-charge / Custodian'
  },
  // {
  //   label: 'Linked GL Account',
  //   name: 'linkedGlAccount',
  //   type: 'searchableDropdown',
  //   options: glCodeOptions,
  //   labelKey: 'name',
  //   valueKey: 'id',
  //   isClearable: true,
  //   placeholder: 'Select Linked GL Account',
  //   readOnly: disabled
  // },
  {
    label: 'Phone',
    name: 'phone',
    type: 'text',
    placeholder: 'Enter Phone'
  },
  {
    label: 'Status',
    name: 'status',
    type: 'dropdown',
    options: statusOptions,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'Select Status',
    required: true,
    disabled
  }
];
