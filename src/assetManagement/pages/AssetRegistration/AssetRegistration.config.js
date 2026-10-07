// --- @assetManagement module ---
import ASSET_TYPE_OPTIONS from '@assetManagement/Utils/asset_type';

export const columns = [
  { label: 'Asset Code', key: 'assetCode' },
  { label: 'Asset Name', key: 'assetName' },
  { label: 'Asset Group', key: 'assetGroupName' },
  {
    label: 'Asset Type',
    key: 'assetType',
    render: (value) =>
      ASSET_TYPE_OPTIONS.find((option) => option.value === value)?.label ??
      value
  }
];

export const getSearchFields = (assetGroupOptions = []) => [
  {
    label: 'Asset Code',
    name: 'AssetCode',
    type: 'text',
    placeholder: 'Search'
  },
  {
    label: 'Name',
    name: 'AssetName',
    type: 'text',
    placeholder: 'Search'
  },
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
    label: 'Purchase Date From',
    name: 'PurchaseDateFrom',
    type: 'datePicker'
  },
  {
    label: 'Purchase Date To',
    name: 'PurchaseDateTo',
    type: 'datePicker'
  }
  // Commented out for now - no Supplier data source available yet
  // {
  //   label: 'Supplier',
  //   name: 'Supplier',
  //   type: 'text',
  //   placeholder: 'Supplier'
  // }
];
