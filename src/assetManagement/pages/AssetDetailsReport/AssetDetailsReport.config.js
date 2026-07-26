import formatDate from '../../../accounting/utils/formatDate';
import amountFormatter from '../../../accounting/utils/other-text';

export const STATUS_FILTER_OPTIONS = [
  { label: 'Active', value: 1 },
  { label: 'Inactive', value: 2 }
];

const wrapStyle = (maxWidth) => ({
  maxWidth,
  whiteSpace: 'normal',
  wordBreak: 'break-word'
});

export const headings = [
  { label: 'Asset Name', key: 'assetName', style: wrapStyle('9.5rem') },
  { label: 'GL Name', key: 'glName', style: wrapStyle('8rem') },
  { label: 'Parent GL', key: 'parentGl', style: wrapStyle('8.5rem') },
  { label: 'Asset Code', key: 'assetCode', style: wrapStyle('6.5rem') },
  {
    label: 'Cost/Unit',
    key: 'costPerUnit',
    className: 'text-end',
    style: wrapStyle('6.5rem'),
    render: (value) => amountFormatter(value)
  },
  {
    label: 'Base Price',
    key: 'basePrice',
    className: 'text-end',
    style: wrapStyle('6.5rem'),
    render: (value) => amountFormatter(value)
  },
  {
    label: 'Payment Mode',
    key: 'paymentModeName',
    style: wrapStyle('7rem')
  },
  {
    label: 'Acquisition Date',
    key: 'acquisitionDate',
    className: 'text-center',
    style: wrapStyle('7.5rem'),
    render: (value) => formatDate(value)
  },
  { label: 'Supplier', key: 'supplierName', style: wrapStyle('9rem') },
  { label: 'Brand', key: 'brand', style: wrapStyle('5.5rem') },
  { label: 'Model', key: 'model', style: wrapStyle('6.5rem') },
  { label: 'Serial No', key: 'serialNo', style: wrapStyle('7rem') },
  {
    label: 'Dep. Rate',
    key: 'depreciationRate',
    className: 'text-end',
    style: wrapStyle('5rem')
  },
  {
    label: 'Acc. Depreciation',
    key: 'accumulatedDepreciation',
    className: 'text-center',
    style: wrapStyle('8.5rem'),
    render: (value) => amountFormatter(value)
  },
  {
    label: 'WDV',
    key: 'writtenDownValue',
    className: 'text-end',
    style: wrapStyle('6.5rem'),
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
    type: 'dropdown',
    options: STATUS_FILTER_OPTIONS,
    dataLabel: 'label',
    dataValue: 'value',
    placeholder: 'Select Status',
    isSearchable: true
  }
];
