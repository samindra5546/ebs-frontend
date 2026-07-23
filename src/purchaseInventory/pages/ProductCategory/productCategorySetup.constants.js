export const FIELD_COL = 'col-12 col-sm-6 col-lg-4';

export const EMPTY_VALUES = {
  categoryName: '',
  parentCategoryId: null,
  costingMethod: '',
  inventoryValuationMethod: '',
  incomeAccountId: null,
  expenseAccountId: null,
  stockAccountId: null,
  stockVariationAccountId: null
};

// isParent is a raw 'P'/'C' code off the tree API — derive a display label,
// same convention as AssetGroupList's isParentGroup-derived Status column.
const typeLabel = (item) => (item?.isParent === 'P' ? 'Parent' : 'Child');

export const PRODUCT_CATEGORY_COLUMNS = [
  // Dedicated, unlabeled expand/collapse column — DataTable's tree mode
  // always takes over the FIRST column's header+cell for the chevron
  // toggle, so keeping it separate from Category Name (same pattern as
  // ChartOfAccounting.jsx's blank 'sl' column) means Category Name gets to
  // render as a normal, properly-headered column right after it.
  {
    header: '',
    accessorKey: 'sl',
    meta: { hideInToggler: true },
    size: 60,
    enableSorting: false,
    enableGlobalFilter: false,
    enableColumnFilter: false
  },
  {
    header: 'Category Name',
    accessorKey: 'categoryName',
    enableColumnFilter: true,
    filterFn: 'customFilter'
  },
  {
    header: 'Type',
    id: 'type',
    accessorFn: typeLabel,
    enableSorting: false,
    meta: {
      align: 'center',
      filterType: 'select',
      filterOptions: [
        { value: '', label: '-- Select --' },
        { value: 'Parent', label: 'Parent' },
        { value: 'Child', label: 'Child' }
      ]
    },
    filterFn: 'selectorFilter'
  }
];

export const getProductCategoryInfoFields = ({
  parentCategoryOptions = [],
  costingMethodOptions = [],
  inventoryValuationMethodOptions = [],
  glAccountOptions = [],
  excludeCategoryId,
  disabled = false
}) => [
  {
    label: 'Category Name',
    name: 'categoryName',
    type: 'text',
    placeholder: 'Enter Category Name',
    required: true,
    disabled
  },
  {
    label: 'Parent Category',
    name: 'parentCategoryId',
    type: 'searchableDropdown',
    // A category can't be its own parent — only relevant in update mode.
    options: parentCategoryOptions.filter(
      (opt) => opt?.id !== excludeCategoryId
    ),
    labelKey: 'path',
    valueKey: 'id',
    isClearable: true,
    placeholder: 'Select Parent Category',
    readOnly: disabled
  },
  {
    label: 'Costing Method',
    name: 'costingMethod',
    type: 'searchableDropdown',
    options: costingMethodOptions,
    labelKey: 'name',
    valueKey: 'value',
    placeholder: 'Select Costing Method',
    required: true,
    readOnly: disabled
  },
  {
    label: 'Inventory Valuation Method',
    name: 'inventoryValuationMethod',
    type: 'searchableDropdown',
    options: inventoryValuationMethodOptions,
    labelKey: 'name',
    valueKey: 'value',
    placeholder: 'Select Inventory Valuation Method',
    required: true,
    readOnly: disabled
  },
  {
    label: 'Income Account',
    name: 'incomeAccountId',
    type: 'searchableDropdown',
    options: glAccountOptions,
    labelKey: 'name',
    valueKey: 'id',
    placeholder: 'Select Income Account',
    required: true,
    readOnly: disabled
  },
  {
    label: 'Expense Account',
    name: 'expenseAccountId',
    type: 'searchableDropdown',
    options: glAccountOptions,
    labelKey: 'name',
    valueKey: 'id',
    placeholder: 'Select Expense Account',
    required: true,
    readOnly: disabled
  },
  {
    label: 'Stock Account',
    name: 'stockAccountId',
    type: 'searchableDropdown',
    options: glAccountOptions,
    labelKey: 'name',
    valueKey: 'id',
    placeholder: 'Select Stock Account',
    required: true,
    readOnly: disabled
  },
  {
    label: 'Stock Variation Account',
    name: 'stockVariationAccountId',
    type: 'searchableDropdown',
    options: glAccountOptions,
    labelKey: 'name',
    valueKey: 'id',
    placeholder: 'Select Stock Variation Account',
    required: true,
    readOnly: disabled
  }
];
