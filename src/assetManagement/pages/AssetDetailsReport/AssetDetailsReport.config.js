import amountFormatter from '../../../accounting/utils/other-text';

export const headings = [
  { label: 'Asset Name', key: 'assetName' },
  { label: 'GL Name', key: 'glName' },
  { label: 'Asset ID', key: 'assetId' },
  {
    label: 'Cost/Unit',
    key: 'costPerUnit',
    className: 'text-end',
    render: (value) => amountFormatter(value)
  },
  {
    label: 'Base Price',
    key: 'basePrice',
    className: 'text-end',
    render: (value) => amountFormatter(value)
  },
  { label: 'Payment Mode', key: 'paymentMode' },
  { label: 'Acquisition Date', key: 'acquisitionDate' },
  { label: 'Supplier', key: 'supplier' },
  { label: 'Brand', key: 'brand' },
  { label: 'Model', key: 'model' },
  { label: 'Serial No', key: 'serialNo' },
  { label: 'Dep. Rate', key: 'depRate', className: 'text-end' },
  {
    label: 'Acc. Depreciation',
    key: 'accDepreciation',
    className: 'text-end',
    render: (value) => amountFormatter(value)
  },
  {
    label: 'WDV',
    key: 'wdv',
    className: 'text-end',
    render: (value) => amountFormatter(value)
  }
];

export const getSearchFields = (assetGroupOptions = []) => [
  {
    label: 'Asset Group',
    name: 'AssetGroupId',
    type: 'dropdown',
    options: assetGroupOptions,
    dataLabel: 'assetGroupName',
    dataValue: 'id',
    placeholder: 'Select Asset Group',
    isSearchable: true
  },
  {
    label: 'Asset Name',
    name: 'AssetName',
    type: 'text',
    placeholder: 'Search'
  },
  {
    label: 'Status',
    name: 'Status',
    type: 'text',
    placeholder: 'Search'
  }
];
