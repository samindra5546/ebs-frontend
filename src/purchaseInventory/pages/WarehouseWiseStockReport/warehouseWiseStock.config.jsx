// --- @purchaseInventory module ---
import { renderQuantity } from '@purchaseInventory/Utils/listRenderers';

// --- other modules ---
import amountFormatter from '@accounting/utils/other-text';

const quantityColumn = (header, accessorKey) => ({
  header,
  accessorKey,
  cell: ({ getValue }) => renderQuantity(getValue()),
  meta: { align: 'right' }
});

export const getWarehouseStockColumns = (page, size) => [
  {
    header: 'SL',
    accessorKey: 'sl',
    size: 60,
    cell: ({ row }) => row.index + 1 + size * (page - 1),
    enableSorting: false,
    enableGlobalFilter: false,
    enableColumnFilter: false
  },
  { header: 'Product', accessorKey: 'productName' },
  { header: 'SKU', accessorKey: 'sku' },
  {
    header: 'Warehouse',
    accessorKey: 'warehouseName',
    cell: ({ getValue }) =>
      getValue() ?? <span className="text-muted">Not in stock</span>
  },
  { header: 'UOM', accessorKey: 'uomName', size: 90 },
  {
    header: 'Unit Cost',
    accessorKey: 'unitCost',
    cell: ({ getValue }) => amountFormatter(getValue() ?? 0),
    meta: { align: 'right' }
  },
  quantityColumn('On Hand', 'onHand'),
  quantityColumn('Reserved', 'reserved'),
  quantityColumn('Free to Use', 'freeToUse'),
  quantityColumn('Incoming', 'incoming'),
  quantityColumn('Outgoing', 'outgoing'),
  {
    header: 'Total Value',
    accessorKey: 'totalValue',
    cell: ({ getValue }) => (
      <span className="fw-bold">{amountFormatter(getValue() ?? 0)}</span>
    ),
    meta: { align: 'right' }
  }
];

export const getWarehouseStockSearchFields = (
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
    type: 'dropdown',
    options: warehouseOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select Warehouse',
    isSearchable: true
  },
  {
    label: 'Category',
    name: 'categoryId',
    type: 'dropdown',
    options: categoryOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select Category',
    isSearchable: true
  }
];
