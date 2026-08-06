import amountFormatter from '@accounting/utils/other-text';

import { renderDate } from '@purchaseInventory/Utils/listRenderers';

/** Column order/keys mirror the PurchaseReport/PurchaseOrderSummary row. */
export const getColumns = () => [
  {
    header: 'SL',
    accessorKey: 'sl',
    size: 50,
    // No pagination on this report, so the row index IS the serial number.
    cell: ({ row }) => row.index + 1,
    enableSorting: false,
    enableGlobalFilter: false,
    enableColumnFilter: false
  },
  {
    header: 'Order Date',
    accessorKey: 'orderDate',
    cell: ({ getValue }) => renderDate(getValue())
  },
  { header: 'Order No', accessorKey: 'orderNo' },
  { header: 'Supplier', accessorKey: 'supplierName' },
  { header: 'Product', accessorKey: 'productName' },
  { header: 'Cost Head', accessorKey: 'costHead' },
  {
    header: 'Quantity',
    accessorKey: 'quantity',
    cell: ({ getValue }) => amountFormatter(getValue()),
    meta: { align: 'right' }
  },
  {
    header: 'Price',
    accessorKey: 'price',
    cell: ({ getValue }) => amountFormatter(getValue()),
    meta: { align: 'right' }
  },
  { header: 'Currency', accessorKey: 'currency', meta: { align: 'center' } },
  {
    header: 'Amount',
    accessorKey: 'amount',
    cell: ({ getValue }) => amountFormatter(getValue()),
    meta: { align: 'right' }
  }
];

export const PDF_HEADER = [
  'Order Date',
  'Order No',
  'Supplier',
  'Product',
  'Cost Head',
  'Quantity',
  'Price',
  'Currency',
  'Amount'
];

// A4 landscape usable width is ~762pt. Supplier/Product/Cost Head carry the
// unpredictable content and share the '*'; everything else is fixed.
// pdfMake accepts a plain '*' only — never a weighted '2*'.
export const PDF_COLUMN_WIDTHS = [65, 85, '*', '*', '*', 55, 65, 50, 70];

export const toPdfRow = (item) => [
  renderDate(item?.orderDate),
  item?.orderNo ?? '',
  item?.supplierName ?? '',
  item?.productName ?? '',
  item?.costHead ?? '',
  amountFormatter(item?.quantity),
  amountFormatter(item?.price),
  item?.currency ?? '',
  amountFormatter(item?.amount)
];

/** A `format` also flags the column for string->number coercion on export. */
export const EXCEL_COLUMNS = [
  { key: 'orderDate', label: 'Order Date', width: 16 },
  { key: 'orderNo', label: 'Order No', width: 20 },
  { key: 'supplierName', label: 'Supplier', width: 24 },
  { key: 'productName', label: 'Product', width: 26 },
  { key: 'costHead', label: 'Cost Head', width: 20 },
  { key: 'quantity', label: 'Quantity', format: '#,##0.00', width: 14 },
  { key: 'price', label: 'Price', format: '#,##0.00', width: 16 },
  { key: 'currency', label: 'Currency', width: 12 },
  { key: 'amount', label: 'Amount', format: '#,##0.00', width: 18 }
];

/** Dates are display-formatted before export, not coerced. */
export const EXCEL_FORMATTERS = { orderDate: renderDate };

export const getSearchFields = (supplierOptions = []) => [
  {
    label: 'PO No',
    name: 'poNo',
    type: 'text',
    placeholder: 'Enter PO No'
  },
  {
    label: 'Supplier',
    name: 'supplierId',
    type: 'searchableDropdown',
    options: supplierOptions,
    labelKey: 'name',
    valueKey: 'id',
    isClearable: true,
    placeholder: 'Select Supplier'
  },
  {
    label: 'Start Date',
    name: 'startDate',
    type: 'datePicker',
    required: true
  },
  {
    label: 'End Date',
    name: 'endDate',
    type: 'datePicker',
    required: true
  }
];
