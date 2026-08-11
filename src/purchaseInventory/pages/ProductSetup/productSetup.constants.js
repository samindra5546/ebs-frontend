// 4 fields per row on large screens (was 3) - purely a density change, it
// packs each section into fewer rows without touching any field config.
export const FIELD_COL = 'col-12 col-sm-6 col-lg-3';

export const EMPTY_VALUES = {
  productName: '',
  sku: '',
  description: '',
  categoryId: '',
  imageUrl: '',
  uomId: '',
  basePrice: '',
  salePrice: '',
  minOrderQty: '',
  maxOrderQty: '',
  reorderQty: '',
  serialPrefix: '',
  serialLength: '',
  serialStartFrom: '',
  isRawMaterial: false,
  isFinishedGoods: false,
  isAsset: false,
  availableInSo: false,
  availableInPo: false
};

export const YES_NO_OPTIONS = [
  { value: true, name: 'Yes' },
  { value: false, name: 'No' }
];

const yesNo = (value) => (value ? 'Yes' : 'No');

export const getProductListHeadings = (categoryOptionsById = {}) => [
  { label: 'Product Name', key: 'productName' },
  { label: 'SKU', key: 'sku' },
  {
    label: 'Category',
    key: 'categoryId',
    render: (value) => categoryOptionsById?.[value] ?? ''
  },
  { label: 'UOM', key: 'uomName' },
  {
    label: 'Base Price',
    key: 'basePrice',
    className: 'text-end',
    render: (value) => Number(value ?? 0).toFixed(2)
  },
  {
    label: 'Sale Price',
    key: 'salePrice',
    className: 'text-end',
    render: (value) => Number(value ?? 0).toFixed(2)
  },
  {
    label: 'Reorder Qty',
    key: 'reorderQty',
    className: 'text-end',
    render: (value) => Number(value ?? 0).toFixed(2)
  },
  {
    label: 'On Hand',
    key: 'onHandQty',
    className: 'text-end',
    render: (value) => Number(value ?? 0).toFixed(2)
  },
  {
    label: 'Reserved',
    key: 'reservedQty',
    className: 'text-end',
    render: (value) => Number(value ?? 0).toFixed(2)
  },
  {
    label: 'Available',
    key: 'availableQty',
    className: 'text-end',
    render: (value) => Number(value ?? 0).toFixed(2)
  },
  {
    label: 'Available in SO',
    key: 'availableInSo',
    className: 'text-center',
    render: yesNo
  },
  {
    label: 'Available in PO',
    key: 'availableInPo',
    className: 'text-center',
    render: yesNo
  }
];

export const getProductExportColumns =
  (categoryOptionsById = {}) =>
  (item) => ({
    'Product Name': item?.productName,
    SKU: item?.sku,
    Category: categoryOptionsById?.[item?.categoryId] ?? '',
    UOM: item?.uomName,
    'Base Price': Number(item?.basePrice ?? 0).toFixed(2),
    'Sale Price': Number(item?.salePrice ?? 0).toFixed(2),
    'Reorder Qty': Number(item?.reorderQty ?? 0).toFixed(2),
    'On Hand': Number(item?.onHandQty ?? 0).toFixed(2),
    Reserved: Number(item?.reservedQty ?? 0).toFixed(2),
    Available: Number(item?.availableQty ?? 0).toFixed(2),
    'Available in SO': yesNo(item?.availableInSo),
    'Available in PO': yesNo(item?.availableInPo)
  });

export const getProductSearchFields = ({
  categoryOptions = [],
  warehouseOptions = []
}) => [
  {
    label: 'Search',
    name: 'search',
    type: 'text',
    placeholder: 'Search by product name or SKU'
  },
  {
    label: 'Category',
    name: 'categoryId',
    type: 'searchableDropdown',
    options: categoryOptions,
    labelKey: 'categoryName',
    valueKey: 'id',
    isClearable: true,
    placeholder: 'Select Category'
  },
  {
    label: 'Warehouse',
    name: 'warehouseId',
    type: 'searchableDropdown',
    options: warehouseOptions,
    labelKey: 'name',
    valueKey: 'id',
    isClearable: true,
    placeholder: 'Select Warehouse'
  },
  {
    label: 'Available in SO',
    name: 'availableInSo',
    type: 'dropdown',
    options: YES_NO_OPTIONS,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'All'
  },
  {
    label: 'Available in PO',
    name: 'availableInPo',
    type: 'dropdown',
    options: YES_NO_OPTIONS,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'All'
  }
];

export const getProductBasicFields = ({
  categoryOptions = [],
  uomOptions = [],
  onUomChange = () => {},
  disabled = false
}) => [
  {
    label: 'Product Name',
    name: 'productName',
    type: 'text',
    placeholder: 'Enter Product Name',
    required: true,
    disabled
  },
  {
    label: 'SKU',
    name: 'sku',
    type: 'text',
    placeholder: 'Enter SKU',
    required: true,
    disabled
  },
  {
    label: 'Category',
    name: 'categoryId',
    type: 'searchableDropdown',
    options: categoryOptions,
    // `path`, because ProductFormModal feeds this from
    // ProductCategory/PathDropdown ({ id, path }). getProductSearchFields'
    // Category field is fed from the flat Dropdown instead and keeps
    // `categoryName` - the two builders must not be assumed interchangeable.
    labelKey: 'path',
    valueKey: 'id',
    placeholder: 'Select Category',
    required: true,
    readOnly: disabled
  },
  {
    label: 'Unit of Measurement',
    name: 'uomId',
    type: 'searchableDropdown',
    options: uomOptions,
    labelKey: 'name',
    valueKey: 'id',
    placeholder: 'Select UOM',
    required: true,
    getSelectedValue: onUomChange,
    readOnly: disabled
  }
  // {
  //   label: 'Image URL',
  //   name: 'imageUrl',
  //   type: 'text',
  //   placeholder: 'Enter Image URL',
  //   disabled
  // },
];

export const getProductPricingFields = ({ disabled = false } = {}) => [
  {
    label: 'Base Price',
    name: 'basePrice',
    type: 'number',
    placeholder: 'Enter Base Price',
    disabled
  },
  {
    label: 'Sale Price',
    name: 'salePrice',
    type: 'number',
    placeholder: 'Enter Sale Price',
    disabled
  },
  {
    label: 'Reorder Qty',
    name: 'reorderQty',
    type: 'number',
    placeholder: 'Enter Reorder Qty',
    disabled
  },
  {
    label: 'Min Order Qty',
    name: 'minOrderQty',
    type: 'quantityStepper',
    placeholder: 'Enter Min Order Qty',
    disabled
  },
  {
    label: 'Max Order Qty',
    name: 'maxOrderQty',
    type: 'quantityStepper',
    placeholder: 'Enter Max Order Qty',
    disabled
  }
];

export const getProductSerialFields = ({ disabled = false } = {}) => [
  {
    label: 'Serial Prefix',
    name: 'serialPrefix',
    type: 'text',
    placeholder: 'Enter Serial Prefix',
    disabled
  },
  {
    label: 'Serial Length',
    name: 'serialLength',
    type: 'number',
    placeholder: 'Enter Serial Length',
    disabled
  },
  {
    label: 'Serial Start From',
    name: 'serialStartFrom',
    type: 'number',
    placeholder: 'Enter Serial Start From',
    disabled
  }
];

export const getProductFlagFields = ({ disabled = false } = {}) => [
  { name: 'isRawMaterial', text: 'Raw Material', disabled },
  { name: 'isFinishedGoods', text: 'Finished Goods', disabled },
  { name: 'isAsset', text: 'Asset', disabled },
  { name: 'availableInSo', text: 'Available in Sales Order', disabled },
  { name: 'availableInPo', text: 'Available in Purchase Order', disabled }
];
