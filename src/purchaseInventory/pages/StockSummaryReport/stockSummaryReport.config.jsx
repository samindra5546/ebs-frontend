import amountFormatter from '@accounting/utils/other-text';

/**
 * StockReport/CategoryWiseStock returns one tree:
 *   categories[] > subCategories[] > products[]
 * Every level carries its own totals (group levels: productCount, totalValue,
 * onHand, freeToUse, incoming, assigned; products add sku, unitCost, uom, ...).
 * It is turned into one row shape so DataTable can show it as an expandable
 * tree (`children`), with the first column holding the name of each level.
 */
export const NODE_TYPE = {
  CATEGORY: 'category',
  SUB_CATEGORY: 'subCategory',
  PRODUCT: 'product'
};

const totalsOf = (node) => ({
  productCount: node?.productCount,
  unitCost: null,
  onHand: node?.onHand,
  freeToUse: node?.freeToUse,
  incoming: node?.incoming,
  assigned: node?.assigned,
  totalValue: node?.totalValue
});

export const buildStockTree = (report) =>
  (report?.categories ?? []).map((category) => ({
    rowKey: `c-${category?.categoryId}`,
    nodeType: NODE_TYPE.CATEGORY,
    name: category?.categoryName,
    ...totalsOf(category),
    children: (category?.subCategories ?? []).map((sub, subIndex) => ({
      rowKey: `s-${category?.categoryId}-${sub?.subCategoryId ?? subIndex}`,
      nodeType: NODE_TYPE.SUB_CATEGORY,
      name: sub?.subCategoryName,
      ...totalsOf(sub),
      children: (sub?.products ?? []).map((product) => ({
        rowKey: `p-${product?.productId}`,
        nodeType: NODE_TYPE.PRODUCT,
        name: product?.productName,
        productId: product?.productId,
        sku: product?.sku,
        uomName: product?.uomName,
        unitCost: product?.unitCost,
        onHand: product?.onHand,
        freeToUse: product?.freeToUse,
        incoming: product?.incoming,
        assigned: product?.assigned,
        reorderQty: product?.reorderQty,
        totalValue: product?.totalValue,
        stockStatus: product?.stockStatus,
        stockStatusName: product?.stockStatusName,
        isAsset: product?.isAsset
      }))
    }))
  }));

/** Depth-first rows in screen order, each with its indent level. */
export const flattenStockTree = (nodes, depth = 0) =>
  (nodes ?? []).flatMap((node) => [
    { ...node, depth },
    ...flattenStockTree(node?.children, depth + 1)
  ]);

/**
 * Keeps a product when `matches(product)`, and a group only while it still has
 * a kept product under it. Works on the raw tree, so a group never drags its
 * unfiltered children along.
 */
export const pruneStockTree = (nodes, matches) =>
  (nodes ?? []).flatMap((node) => {
    if (node?.nodeType === NODE_TYPE.PRODUCT)
      return matches(node) ? [node] : [];
    const children = pruneStockTree(node?.children, matches);
    return children.length ? [{ ...node, children }] : [];
  });

const STATUS_BADGE = {
  1: 'bg-success',
  2: 'bg-warning',
  3: 'bg-danger'
};

const isProduct = (row) => row?.original?.nodeType === NODE_TYPE.PRODUCT;
const amountCell = ({ getValue }) => {
  const value = getValue();
  return value === null || value === undefined ? '' : amountFormatter(value);
};

// The first column is the tree column (DataTable puts the expand arrow in it),
// so it carries the name of whichever level the row is.
export const getColumns = () => [
  {
    header: 'Category / Product',
    accessorKey: 'name',
    cell: ({ row, getValue }) =>
      isProduct(row) ? (
        getValue()
      ) : (
        <span className="fw-bold">{getValue()}</span>
      ),
    size: 260
  },
  {
    header: 'SKU',
    accessorKey: 'sku',
    cell: ({ getValue }) => getValue() ?? ''
  },
  {
    header: 'UOM',
    accessorKey: 'uomName',
    size: 90,
    cell: ({ getValue }) => getValue() ?? ''
  },
  {
    header: 'Products',
    accessorKey: 'productCount',
    size: 90,
    cell: ({ row, getValue }) => (isProduct(row) ? '' : getValue()),
    meta: { align: 'right' }
  },
  {
    header: 'Unit Cost',
    accessorKey: 'unitCost',
    cell: amountCell,
    meta: { align: 'right' }
  },
  {
    header: 'On Hand',
    accessorKey: 'onHand',
    cell: amountCell,
    meta: { align: 'right' }
  },
  {
    header: 'Free to Use',
    accessorKey: 'freeToUse',
    cell: amountCell,
    meta: { align: 'right' }
  },
  {
    header: 'Incoming',
    accessorKey: 'incoming',
    cell: amountCell,
    meta: { align: 'right' }
  },
  {
    header: 'Assigned',
    accessorKey: 'assigned',
    cell: amountCell,
    meta: { align: 'right' }
  },
  {
    header: 'Reorder Qty',
    accessorKey: 'reorderQty',
    cell: amountCell,
    meta: { align: 'right' }
  },
  {
    header: 'Total Value',
    accessorKey: 'totalValue',
    cell: ({ row, getValue }) => (
      <span className={isProduct(row) ? '' : 'fw-bold'}>
        {amountCell({ getValue })}
      </span>
    ),
    meta: { align: 'right' }
  },
  {
    header: 'Stock Status',
    accessorKey: 'stockStatusName',
    cell: ({ row, getValue }) =>
      isProduct(row) && getValue() ? (
        <span
          className={`badge ${STATUS_BADGE[row.original.stockStatus] ?? 'bg-secondary'}`}>
          {getValue()}
        </span>
      ) : (
        ''
      ),
    meta: { align: 'center' }
  }
];

export const PDF_HEADER = [
  'Category / Product',
  'SKU',
  'UOM',
  'Unit Cost',
  'On Hand',
  'Free to Use',
  'Incoming',
  'Assigned',
  'Total Value',
  'Status'
];

// A4 landscape usable width is ~762pt. The name column takes the '*' share;
// pdfMake accepts a plain '*' only - NOT a weighted '2*'.
export const PDF_COLUMN_WIDTHS = ['*', 60, 40, 55, 55, 55, 50, 50, 65, 60];

/** One PDF body row per flattened tree row, group rows in bold. */
export const toPdfRow = (row) => {
  const isGroup = row?.nodeType !== NODE_TYPE.PRODUCT;
  const cell = (text) => (isGroup ? { text, bold: true } : text);
  const amount = (value) =>
    value === null || value === undefined ? '' : amountFormatter(value);
  return [
    cell(`${'    '.repeat(row?.depth ?? 0)}${row?.name ?? ''}`),
    row?.sku ?? '',
    row?.uomName ?? '',
    amount(row?.unitCost),
    cell(amount(row?.onHand)),
    cell(amount(row?.freeToUse)),
    cell(amount(row?.incoming)),
    cell(amount(row?.assigned)),
    cell(amount(row?.totalValue)),
    row?.stockStatusName ?? ''
  ];
};

export const EXCEL_COLUMNS = [
  { key: 'name', label: 'Category / Product', width: 32 },
  { key: 'sku', label: 'SKU', width: 15 },
  { key: 'uomName', label: 'UOM', width: 12 },
  { key: 'unitCost', label: 'Unit Cost', format: '#,##0.00', width: 14 },
  { key: 'onHand', label: 'On Hand', format: '#,##0.00', width: 14 },
  { key: 'freeToUse', label: 'Free to Use', format: '#,##0.00', width: 14 },
  { key: 'incoming', label: 'Incoming', format: '#,##0.00', width: 14 },
  { key: 'assigned', label: 'Assigned', format: '#,##0.00', width: 14 },
  { key: 'reorderQty', label: 'Reorder Qty', format: '#,##0.00', width: 14 },
  { key: 'totalValue', label: 'Total Value', format: '#,##0.00', width: 16 },
  { key: 'stockStatusName', label: 'Stock Status', width: 16 }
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
