import amountFormatter from '@accounting/utils/other-text';

import { renderDate } from '@purchaseInventory/Utils/listRenderers';

/** Column order/keys mirror the PurchaseReport/PoVsGrn row. */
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
    header: 'PO Date',
    accessorKey: 'poDate',
    cell: ({ getValue }) => renderDate(getValue())
  },
  { header: 'PO No', accessorKey: 'poNo' },
  { header: 'Supplier', accessorKey: 'supplierName' },
  { header: 'Product', accessorKey: 'productName' },
  {
    header: 'PO Qty',
    accessorKey: 'poQty',
    cell: ({ getValue }) => amountFormatter(getValue()),
    meta: { align: 'right' }
  },
  {
    header: 'PO Amount',
    accessorKey: 'poAmount',
    cell: ({ getValue }) => amountFormatter(getValue()),
    meta: { align: 'right' }
  },
  {
    header: 'GRN Date',
    accessorKey: 'grnDate',
    cell: ({ getValue }) => renderDate(getValue())
  },
  { header: 'GRN No', accessorKey: 'grnNo' },
  {
    header: 'GRN Qty',
    accessorKey: 'grnQty',
    cell: ({ getValue }) => amountFormatter(getValue()),
    meta: { align: 'right' }
  },
  {
    header: 'GRN Amount',
    accessorKey: 'grnAmount',
    cell: ({ getValue }) => amountFormatter(getValue()),
    meta: { align: 'right' }
  },
  {
    header: 'Variance Qty',
    accessorKey: 'varianceQty',
    cell: ({ getValue }) => amountFormatter(getValue()),
    meta: { align: 'right' }
  }
];

export const PDF_HEADER = [
  'PO Date',
  'PO No',
  'Supplier',
  'Product',
  'PO Qty',
  'PO Amount',
  'GRN Date',
  'GRN No',
  'GRN Qty',
  'GRN Amount',
  'Variance Qty'
];

// 11 columns on A4 landscape (~762pt usable) is tight, so only Supplier and
// Product take the '*' share and the preview renders at fontSize 7.
// pdfMake accepts a plain '*' only — never a weighted '2*'.
export const PDF_COLUMN_WIDTHS = [
  55,
  70,
  '*',
  '*',
  45,
  60,
  55,
  65,
  45,
  60,
  55
];

export const toPdfRow = (item) => [
  renderDate(item?.poDate),
  item?.poNo ?? '',
  item?.supplierName ?? '',
  item?.productName ?? '',
  amountFormatter(item?.poQty),
  amountFormatter(item?.poAmount),
  renderDate(item?.grnDate),
  item?.grnNo ?? '',
  amountFormatter(item?.grnQty),
  amountFormatter(item?.grnAmount),
  amountFormatter(item?.varianceQty)
];

/** A `format` also flags the column for string->number coercion on export. */
export const EXCEL_COLUMNS = [
  { key: 'poDate', label: 'PO Date', width: 14 },
  { key: 'poNo', label: 'PO No', width: 20 },
  { key: 'supplierName', label: 'Supplier', width: 22 },
  { key: 'productName', label: 'Product', width: 24 },
  { key: 'poQty', label: 'PO Qty', format: '#,##0.00', width: 12 },
  { key: 'poAmount', label: 'PO Amount', format: '#,##0.00', width: 16 },
  { key: 'grnDate', label: 'GRN Date', width: 14 },
  { key: 'grnNo', label: 'GRN No', width: 20 },
  { key: 'grnQty', label: 'GRN Qty', format: '#,##0.00', width: 12 },
  { key: 'grnAmount', label: 'GRN Amount', format: '#,##0.00', width: 16 },
  {
    key: 'varianceQty',
    label: 'Variance Qty',
    format: '#,##0.00',
    width: 14
  }
];

/** Dates are display-formatted before export, not coerced. */
export const EXCEL_FORMATTERS = {
  poDate: renderDate,
  grnDate: renderDate
};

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
