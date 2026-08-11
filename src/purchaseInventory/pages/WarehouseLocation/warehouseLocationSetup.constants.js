export const FIELD_COL = 'col-12 col-sm-6 col-lg-4';

export const EMPTY_VALUES = {
  warehouseId: '',
  code: '',
  name: '',
  zone: '',
  aisle: '',
  rack: '',
  shelf: '',
  bin: '',
  capacity: '',
  capacityUomId: '',
  status: '',
  remarks: ''
};

export const WAREHOUSE_LOCATION_LIST_HEADINGS = [
  { label: 'Code', key: 'code' },
  { label: 'Name', key: 'name' },
  { label: 'Warehouse', key: 'warehouseName' },
  { label: 'Zone', key: 'zone' },
  { label: 'Bin', key: 'bin' },
  { label: 'Capacity', key: 'capacity', className: 'text-end' },
  { label: 'Capacity UOM', key: 'capacityUomName' },
  { label: 'Status', key: 'statusName', className: 'text-center' }
];

export const getWarehouseLocationSearchFields = ({ warehouseOptions }) => [
  {
    label: 'Search',
    name: 'Search',
    type: 'text',
    placeholder: 'Search by code or name'
  },
  {
    label: 'Warehouse',
    name: 'WarehouseId',
    type: 'dropdown',
    options: warehouseOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select Warehouse'
  }
];

export const getWarehouseLocationInfoFields = ({
  warehouseOptions,
  uomOptions,
  statusOptions,
  disabled = false
}) => [
  {
    label: 'Warehouse',
    name: 'warehouseId',
    type: 'dropdown',
    options: warehouseOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select Warehouse',
    required: true,
    disabled
  },
  {
    label: 'Location Code',
    name: 'code',
    type: 'text',
    placeholder: 'Enter Location Code',
    required: true
  },
  {
    label: 'Location Name',
    name: 'name',
    type: 'text',
    placeholder: 'Enter Location Name',
    required: true
  },
  {
    label: 'Zone',
    name: 'zone',
    type: 'text',
    placeholder: 'Enter Zone'
  },
  {
    label: 'Aisle',
    name: 'aisle',
    type: 'text',
    placeholder: 'Enter Aisle'
  },
  {
    label: 'Rack',
    name: 'rack',
    type: 'text',
    placeholder: 'Enter Rack'
  },
  {
    label: 'Shelf',
    name: 'shelf',
    type: 'text',
    placeholder: 'Enter Shelf'
  },
  {
    label: 'Bin',
    name: 'bin',
    type: 'text',
    placeholder: 'Enter Bin'
  },
  {
    label: 'Capacity',
    name: 'capacity',
    type: 'number',
    placeholder: 'Enter Capacity'
  },
  {
    label: 'Capacity UOM',
    name: 'capacityUomId',
    type: 'dropdown',
    options: uomOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select Capacity UOM',
    disabled
  },
  {
    label: 'Status',
    name: 'status',
    type: 'dropdown',
    options: statusOptions,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'Select Status',
    // Optional - left unset it submits as null, not 0 (0 could be a real
    // status value, so it must not stand in for "not chosen").
    disabled
  }
];
