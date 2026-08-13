import ASSET_STATUS_OPTIONS from '../../../Utils/asset_status';
import ASSET_TYPE_OPTIONS from '../../../Utils/asset_type';
import formatAmountInput from '../../../Utils/formatAmountInput';

export const buildBasicInfoFields = ({
  assetGroupOptions,
  selectedAssetType,
  assetGroupLoading,
  handleAssetTypeChange,
  handleAssetGroupChange
}) => [
  {
    label: 'Asset Name',
    name: 'assetName',
    type: 'text',
    placeholder: 'Enter Asset Name',
    required: true
  },
  {
    label: 'Asset Code',
    name: 'assetCodePrefix',
    type: 'text',
    placeholder: 'Enter Asset Code',
    required: true,
    maxLength: 3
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
    label: 'Specification',
    name: 'specification',
    type: 'textarea',
    placeholder: 'Enter Specification',
    maxLength: 255
  },
  {
    label: 'Asset Type',
    name: 'assetType',
    type: 'dropdown',
    options: ASSET_TYPE_OPTIONS,
    dataLabel: 'label',
    dataValue: 'value',
    placeholder: 'Select',
    required: true,
    getSelectedValue: handleAssetTypeChange
  },
  {
    label: 'Brand',
    name: 'brand',
    type: 'text',
    placeholder: 'Enter Brand'
  },
  {
    label: 'Asset Group',
    name: 'assetGroupId',
    type: 'dropdown',
    options: assetGroupOptions,
    dataLabel: 'assetGroupName',
    dataValue: 'id',
    placeholder: selectedAssetType
      ? assetGroupLoading
        ? 'Loading...'
        : 'Select group'
      : 'Select asset type first',
    required: true,
    disabled: !selectedAssetType,
    getSelectedValue: handleAssetGroupChange
  },
  {
    label: 'Remarks',
    name: 'remarks',
    type: 'textarea',
    placeholder: 'Enter Remarks',
    maxLength: 255
  },
  {
    label: 'Current Status',
    name: 'currentStatus',
    type: 'dropdown',
    options: ASSET_STATUS_OPTIONS,
    dataLabel: 'label',
    dataValue: 'value',
    placeholder: 'Select'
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
    label: 'Salvage Value / Per Asset',
    name: 'salvageValue',
    type: 'number',
    placeholder: 'Enter Salvage Value / Per Asset'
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
  handleSupplierChange
  // paymentModeOptions,
  // paymentGlOptions
}) => [
  {
    label: 'Supplier',
    name: 'supplierId',
    type: 'dropdown',
    options: supplierOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select',
    required: true,
    getSelectedValue: handleSupplierChange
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
  type: 'datePicker'
};
