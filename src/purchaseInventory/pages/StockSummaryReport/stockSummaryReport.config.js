import amountFormatter from '@accounting/utils/other-text';

export const PDF_HEADER = [
  'Product Name',
  'SKU',
  'Warehouse',
  'UOM',
  'Unit Cost',
  'On Hand',
  'Reserved',
  'Free to Use',
  'Incoming',
  'Outgoing',
  'Total Value'
];

// A4 landscape usable width is ~762pt (841.89pt page - 40pt left/right
// margins, see pdfBaseConfiguration.js). Product Name is the only column
// with unpredictable content length, so it takes the '*' share and every
// other (fixed-width) column is sized to its header/content. NOTE: pdfMake
// only accepts a plain '*' - NOT a weighted '2*'/'1.5*' (that's CSS Grid
// syntax; passing it throws "Error: unsupported number: NaN").
export const PDF_COLUMN_WIDTHS = [
  '*', // Product Name
  55, // SKU
  70, // Warehouse
  40, // UOM
  50, // Unit Cost
  45, // On Hand
  45, // Reserved
  50, // Free to Use
  45, // Incoming
  45, // Outgoing
  55 // Total Value
];

// DataTable/tanstack column defs. `page`/`size` are closed over by the SL
// column's cell, so this is a factory called via
// useMemo(() => getColumns(page, size), [page, size]) in the page.
export const getColumns = (page, size) => [
  {
    header: 'SL',
    accessorKey: 'sl',
    size: 50,
    cell: ({ row }) => row.index + 1 + size * (page - 1),
    enableSorting: false,
    enableGlobalFilter: false,
    enableColumnFilter: false
  },
  { header: 'Product Name', accessorKey: 'productName' },
  { header: 'SKU', accessorKey: 'sku' },
  { header: 'Warehouse', accessorKey: 'warehouseName' },
  { header: 'UOM', accessorKey: 'uomName', size: 90 },
  {
    header: 'Unit Cost',
    accessorKey: 'unitCost',
    cell: ({ getValue }) => amountFormatter(getValue()),
    meta: { align: 'right' }
  },
  {
    header: 'On Hand',
    accessorKey: 'onHand',
    cell: ({ getValue }) => amountFormatter(getValue()),
    meta: { align: 'right' }
  },
  {
    header: 'Reserved',
    accessorKey: 'reserved',
    cell: ({ getValue }) => amountFormatter(getValue()),
    meta: { align: 'right' }
  },
  {
    header: 'Free to Use',
    accessorKey: 'freeToUse',
    cell: ({ getValue }) => amountFormatter(getValue()),
    meta: { align: 'right' }
  },
  {
    header: 'Incoming',
    accessorKey: 'incoming',
    cell: ({ getValue }) => amountFormatter(getValue()),
    meta: { align: 'right' }
  },
  {
    header: 'Outgoing',
    accessorKey: 'outgoing',
    cell: ({ getValue }) => amountFormatter(getValue()),
    meta: { align: 'right' }
  },
  {
    header: 'Total Value',
    accessorKey: 'totalValue',
    cell: ({ getValue }) => amountFormatter(getValue()),
    meta: { align: 'right' }
  }
];

export const getSearchFields = (
  warehouseOptions = [],
  categoryOptions = []
) => [
  {
    label: 'Search',
    name: 'search',
    type: 'text',
    placeholder: 'Product name or SKU'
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
    label: 'Category',
    name: 'categoryId',
    type: 'searchableDropdown',
    options: categoryOptions,
    labelKey: 'categoryName',
    valueKey: 'id',
    isClearable: true,
    placeholder: 'Select Category'
  }
];
