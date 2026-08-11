export const FIELD_COL = 'col-12';

// The four GL account fields, which behave as one group: a child category
// inherits all of them from its parent (the backend resolves them), so they are
// required for a parent and disabled/cleared for a child. Kept as a list so the
// modal can clear them without repeating the names.
export const ACCOUNT_FIELD_NAMES = [
  'incomeAccountId',
  'expenseAccountId',
  'stockAccountId',
  'stockVariationAccountId'
];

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

/**
 * @param {boolean} isChild - a Parent Category is selected, so this category is
 *   a child. Its four GL accounts come from the parent and are resolved by the
 *   backend, so they render disabled and stop being required.
 * @param {Function} onParentCategoryChange - fires on user selection only (not
 *   on edit-mode hydration), so the modal can clear any accounts already picked.
 */
export const getProductCategoryInfoFields = ({
  parentCategoryOptions = [],
  costingMethodOptions = [],
  inventoryValuationMethodOptions = [],
  glAccountOptions = [],
  excludeCategoryId,
  disabled = false,
  isChild = false,
  onParentCategoryChange = () => {}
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
    // `categoryName`, not `path`: the options come from ProductCategory/Dropdown,
    // which returns { id, categoryName } - the same shape ProductSetup's Category
    // field uses. `path` only exists on the PathDropdown response, and reading it
    // from these options would render every row blank.
    labelKey: 'categoryName',
    valueKey: 'id',
    isClearable: true,
    placeholder: 'Select Parent Category',
    readOnly: disabled,
    // Selecting/clearing a parent flips whether the account fields apply.
    onChangeHandler: onParentCategoryChange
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
    readOnly: disabled,
    isClearable: true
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
    readOnly: disabled,
    isClearable: true
  },
  {
    label: 'Income Account',
    name: 'incomeAccountId',
    type: 'searchableDropdown',
    options: glAccountOptions,
    labelKey: 'name',
    valueKey: 'id',
    placeholder: 'Select Income Account',
    required: !isChild,
    readOnly: disabled || isChild,
    optionMaxWidth: '400px',
    isClearable: true
  },
  {
    label: 'Expense Account',
    name: 'expenseAccountId',
    type: 'searchableDropdown',
    options: glAccountOptions,
    labelKey: 'name',
    valueKey: 'id',
    placeholder: 'Select Expense Account',
    required: !isChild,
    readOnly: disabled || isChild,
    optionMaxWidth: '400px',
    isClearable: true
  },
  {
    label: 'Stock Account',
    name: 'stockAccountId',
    type: 'searchableDropdown',
    options: glAccountOptions,
    labelKey: 'name',
    valueKey: 'id',
    placeholder: 'Select Stock Account',
    required: !isChild,
    readOnly: disabled || isChild,
    optionMaxWidth: '400px',
    isClearable: true
  },
  {
    label: 'Stock Variation Account',
    name: 'stockVariationAccountId',
    type: 'searchableDropdown',
    options: glAccountOptions,
    labelKey: 'name',
    valueKey: 'id',
    placeholder: 'Select Stock Variation Account',
    required: !isChild,
    readOnly: disabled || isChild,
    optionMaxWidth: '400px',
    isClearable: true
  }
];
