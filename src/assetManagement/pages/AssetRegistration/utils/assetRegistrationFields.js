// --- @assetManagement module ---
import ASSET_TYPE_OPTIONS from '@assetManagement/Utils/asset_type';
import formatAmountInput from '@assetManagement/Utils/formatAmountInput';

export const buildBasicInfoFields = ({
  assetGroupOptions,
  selectedAssetType,
  assetGroupLoading,
  selectedAssetGroupId,
  assetNameOptions,
  assetNameLoading,
  handleAssetTypeChange,
  handleAssetGroupChange
}) => [
  {
    label: 'Asset Type',
    name: 'assetType',
    type: 'searchableDropdown',
    options: ASSET_TYPE_OPTIONS,
    labelKey: 'label',
    valueKey: 'value',
    placeholder: 'Select asset type',
    required: true,
    isClearable: true,
    optionMaxWidth: '100%',
    onChangeHandler: handleAssetTypeChange
  },
  {
    label: 'Asset Group',
    name: 'assetGroupId',
    type: 'searchableDropdown',
    options: assetGroupOptions,
    labelKey: 'assetGroupName',
    valueKey: 'id',
    isLoading: assetGroupLoading,
    placeholder: selectedAssetType
      ? assetGroupLoading
        ? 'Loading...'
        : 'Search asset group'
      : 'Select asset type first',
    required: true,
    isClearable: true,
    readOnly: !selectedAssetType,
    optionMaxWidth: '100%',
    onChangeHandler: handleAssetGroupChange
  },
  {
    label: 'Asset Name',
    name: 'assetName',
    type: 'assetNameSelect',
    names: assetNameOptions,
    isLoading: assetNameLoading,
    placeholder: selectedAssetGroupId
      ? assetNameLoading
        ? 'Loading...'
        : 'Select or type an asset name'
      : 'Select asset group first',
    required: true,
    readOnly: !selectedAssetGroupId
  },
  {
    label: 'Asset Code',
    name: 'assetCodePrefix',
    type: 'text',
    placeholder: 'Select Asset Group to auto-fill',
    required: true,
    maxLength: 3,
    disabled: true
  },
  {
    label: 'Number of Asset',
    name: 'numberOfAsset',
    type: 'quantityStepper',
    min: 1,
    placeholder: 'Enter Number of Asset'
  },
  {
    label: 'Asset Serial No / Model No',
    name: 'serialOrModelNo',
    type: 'text',
    placeholder: 'Enter Serial No / Model No'
  },
  {
    label: 'Model',
    name: 'model',
    type: 'text',
    placeholder: 'Enter Model'
  },
  {
    label: 'Brand',
    name: 'brand',
    type: 'text',
    placeholder: 'Enter Brand'
  },
  {
    label: 'Specification',
    name: 'specification',
    type: 'textarea',
    placeholder: 'Enter Specification',
    maxLength: 1000
  },
  {
    label: 'Remarks',
    name: 'remarks',
    type: 'textarea',
    placeholder: 'Enter Remarks',
    maxLength: 1000
  }
];

export const buildFinancialInfoFields = () => [
  {
    label: 'Cost Price per Unit',
    name: 'costPricePerUnit',
    type: 'text',
    placeholder: 'Enter Cost Price per Unit',
    required: true,
    style: { textAlign: 'right' },
    onChangeCustom: formatAmountInput
  },
  {
    label: 'Cost of Purchase',
    name: 'costOfPurchase',
    type: 'number',
    placeholder: 'Cost of Purchase',
    required: true,
    disabled: true
  },
  {
    label: 'TDS',
    name: 'tds',
    type: 'number',
    placeholder: 'Enter TDS'
  },
  {
    label: 'VDS',
    name: 'vds',
    type: 'number',
    placeholder: 'Enter VDS'
  },
  {
    label: 'Date of Acquisition',
    name: 'dateOfAcquisition',
    type: 'datePicker',
    required: true
  }
];

export const buildPurchaseInfoFields = ({
  supplierOptions,
  supplierLoading,
  supplierPlaceholder,
  hasPayableGl,
  handleSupplierChange
  // paymentModeOptions,
  // paymentGlOptions
}) => [
  {
    label: 'Supplier',
    name: 'supplierId',
    type: 'searchableDropdown',
    options: supplierOptions,
    labelKey: 'name',
    valueKey: 'id',
    isLoading: supplierLoading,
    placeholder: supplierPlaceholder,
    required: true,
    isClearable: true,
    readOnly: !hasPayableGl,
    optionMaxWidth: '100%',
    onChangeHandler: handleSupplierChange
  },
  {
    label: 'Purchase Order No / Invoice No',
    name: 'purchaseOrderOrInvoiceNo',
    type: 'text',
    placeholder: 'Enter Purchase Order No / Invoice No'
  },
  {
    label: 'Purchase Date',
    name: 'purchaseDate',
    type: 'datePicker',
    required: true
  },
  {
    label: 'Warranty Expiry Date',
    name: 'warrantyExpiryDate',
    type: 'datePicker'
  }
  // Payment fields are parked, not dropped. Leading commas below keep this
  // block uncommentable as-is. Re-enabling them also means restoring the
  // matching defaultValues / payload keys and the two option fetches in
  // AssetRegistrationCreate.jsx (all commented out there too).
  //   ,{
  //     label: 'Payment Amount',
  //     name: 'paymentAmount',
  //     type: 'number',
  //     placeholder: 'Enter Payment Amount'
  //   },
  //   {
  //     label: 'Payment Mode',
  //     name: 'paymentMode',
  //     type: 'dropdown',
  //     options: paymentModeOptions,
  //     dataLabel: 'name',
  //     dataValue: 'value',
  //     placeholder: 'Select'
  //   },
  //   {
  //     label: 'GL Name & Code',
  //     name: 'paymentGlId',
  //     type: 'searchableDropdown',
  //     options: paymentGlOptions,
  //     labelKey: 'displayLabel',
  //     valueKey: 'id',
  //     placeholder: 'Select'
  //   }
];

export const depreciationStartDateField = {
  label: 'Depreciation Start Date',
  name: 'depreciationStartDate',
  type: 'datePicker',
  required: true
};
