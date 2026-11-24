import { renderQuantity } from '@purchaseInventory/Utils/listRenderers';

import { format } from '@/shared/utils/dateFns';

// StockReport/MovesHistory `direction`: 1 = In, 2 = Out.
const DIRECTION_IN = 1;

const renderDateTime = (value) =>
  value ? format(new Date(value), 'dd MMM, yyyy hh:mm a') : '-';

// DataTable/tanstack column defs. `page`/`size` are closed over by the SL
// column so it keeps counting across pages (the API's own `sl` restarts at 1
// on every page only if the backend pages it - this stays correct either way).
export const getHistoryColumns = (page, size) => [
  {
    header: 'SL',
    accessorKey: 'sl',
    size: 60,
    cell: ({ row }) => row.index + 1 + size * (page - 1),
    enableSorting: false,
    enableGlobalFilter: false,
    enableColumnFilter: false
  },
  {
    header: 'Date',
    accessorKey: 'date',
    cell: ({ getValue }) => renderDateTime(getValue())
  },
  { header: 'Reference', accessorKey: 'reference' },
  { header: 'Movement Type', accessorKey: 'movementTypeName' },
  { header: 'From', accessorKey: 'from' },
  { header: 'To', accessorKey: 'to' },
  {
    header: 'Quantity',
    accessorKey: 'quantity',
    cell: ({ row, getValue }) => {
      const isIn = row.original?.direction === DIRECTION_IN;
      return (
        <span className={isIn ? 'text-success fw-bold' : 'text-danger fw-bold'}>
          {isIn ? '+' : '-'}
          {renderQuantity(getValue())}
        </span>
      );
    },
    meta: { align: 'right' }
  },
  {
    header: 'Direction',
    accessorKey: 'directionName',
    cell: ({ row, getValue }) => (
      <span
        className={`badge ${
          row.original?.direction === DIRECTION_IN ? 'bg-success' : 'bg-danger'
        }`}>
        {getValue()}
      </span>
    ),
    meta: { align: 'center' }
  },
  { header: 'UOM', accessorKey: 'uomName', size: 90 },
  {
    header: 'Balance After',
    accessorKey: 'balanceQtyAfter',
    cell: ({ getValue }) => renderQuantity(getValue()),
    meta: { align: 'right' }
  }
];

export const getHistorySearchFields = (warehouseOptions = []) => [
  {
    label: 'Search',
    name: 'search',
    type: 'text',
    placeholder: 'Reference, from or to'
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
  { label: 'From Date', name: 'fromDate', type: 'datePicker' },
  { label: 'To Date', name: 'toDate', type: 'datePicker' }
];
