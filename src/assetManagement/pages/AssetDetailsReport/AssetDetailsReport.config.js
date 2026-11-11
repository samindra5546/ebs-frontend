// --- @assetManagement module ---
import ASSET_TYPE_OPTIONS from '@assetManagement/Utils/asset_type';

// --- other modules ---
import formatDate from '@accounting/utils/formatDate';
import amountFormatter from '@accounting/utils/other-text';

export const PDF_HEADER = [
  'Asset Name',
  'GL Name',
  'Parent GL',
  'Unit Code',
  'Cost/Unit',
  'Base Price',
  'Payment Mode',
  'Acquisition Date',
  'Supplier',
  'Brand',
  'Model',
  'Serial No',
  'Dep. Rate',
  'Acc. Depreciation',
  'WDV'
];

// A4 landscape usable width is ~762pt (841.89pt page - 40pt left/right
// margins each, from pdfBaseConfiguration.js's DEFAULT/LETTERHEAD margins -
// both use 40pt sides). All-fixed pt widths undercounted pdfMake's own cell
// padding/borders on top of that, so the table still ran past the margin.
// The 4 free-text columns (names/descriptions, the ones with the least
// predictable content length) use pdfMake's '*' sizing instead of fixed pt -
// it solves their widths from whatever's actually left after the fixed
// columns, so they can never overflow the page regardless of padding
// overhead. NOTE: pdfMake only accepts a plain '*' (equal share among all
// '*' columns) - NOT a weighted '2*'/'1.5*' (that's CSS Grid syntax, not
// pdfMake's; passing it throws "Error: unsupported number: NaN" since
// pdfMake tries to parse the string as a plain number).
export const PDF_COLUMN_WIDTHS = [
  '*', // Asset Name
  '*', // GL Name
  '*', // Parent GL
  55, // Unit Code
  48, // Cost/Unit
  48, // Base Price
  35, // Payment Mode
  45, // Acquisition Date
  '*', // Supplier
  38, // Brand
  40, // Model
  50, // Serial No
  28, // Dep. Rate
  52, // Acc. Depreciation
  48 // WDV
];

// DataTable/tanstack column defs (same shape as the other report previews -
// CustomerWiseBalance.jsx, GeneralReportDetails.jsx, TrialBalanceReportPreview.jsx).
// `page`/`size` are closed over by the SL column's cell, so this is a factory
// called via useMemo(() => getColumns(page, size), [page, size]) in the page,
// not a static export.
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
  { header: 'Asset Name', accessorKey: 'assetName' },
  { header: 'GL Name', accessorKey: 'glName' },
  { header: 'Parent GL', accessorKey: 'parentGl' },
  { header: 'Unit Code', accessorKey: 'unitCode' },
  {
    header: 'Cost/Unit',
    accessorKey: 'costPerUnit',
    cell: ({ getValue }) => amountFormatter(getValue()),
    meta: { align: 'right' }
  },
  {
    header: 'Base Price',
    accessorKey: 'basePrice',
    cell: ({ getValue }) => amountFormatter(getValue()),
    meta: { align: 'right' }
  },
  {
    header: 'Payment Mode',
    accessorKey: 'paymentModeName',
    size: 100,
    meta: { align: 'center' }
  },
  {
    header: 'Acquisition Date',
    accessorKey: 'acquisitionDate',
    cell: ({ getValue }) => formatDate(getValue()),
    size: 100,
    meta: { align: 'center' }
  },
  { header: 'Supplier', accessorKey: 'supplierName' },
  { header: 'Brand', accessorKey: 'brand', size: 100 },
  { header: 'Model', accessorKey: 'model' },
  { header: 'Serial No', accessorKey: 'serialNo' },
  {
    header: 'Dep. Rate',
    accessorKey: 'depreciationRate',
    cell: ({ getValue }) => amountFormatter(getValue()),
    size: 80,
    meta: { align: 'right' }
  },
  {
    header: 'Acc. Depreciation',
    accessorKey: 'accumulatedDepreciation',
    cell: ({ getValue }) => amountFormatter(getValue()),
    meta: { align: 'right' }
  },
  {
    header: 'WDV',
    accessorKey: 'writtenDownValue',
    cell: ({ getValue }) => amountFormatter(getValue()),
    meta: { align: 'right' }
  }
];

// Same rule as the Trial Balance filter: Currency is ALWAYS offered; Branches
// only for a consolidated active branch (any other branch searches its own
// branch id, passed by the page). Names match TB's keys (branchIds,
// currencyCode).
export const getSearchFields = (
  assetGroupOptions = [],
  {
    supplierOptions = [],
    statusOptions = [],
    isConsolidated = false,
    branchOptions = [],
    currencyOptions = [],
    onBranchesChange = () => {}
  } = {}
) => [
  // Search-everything filter hidden for now (kept for when it is needed again).
  // {
  //   label: 'Search',
  //   name: 'Search',
  //   type: 'text',
  //   placeholder: 'Search everything'
  // },
  {
    label: 'Asset Group',
    name: 'AssetGroupId',
    type: 'dropdown',
    options: assetGroupOptions,
    dataLabel: 'assetGroupName',
    dataValue: 'id',
    placeholder: 'Select Asset Group',
    isSearchable: true
  },
  {
    label: 'Asset Type',
    name: 'AssetType',
    type: 'dropdown',
    options: ASSET_TYPE_OPTIONS,
    dataLabel: 'label',
    dataValue: 'value',
    placeholder: 'Select Asset Type',
    isSearchable: true
  },
  {
    label: 'Asset Name',
    name: 'AssetName',
    type: 'text',
    placeholder: 'Search'
  },
  {
    label: 'Supplier',
    name: 'SupplierId',
    type: 'dropdown',
    options: supplierOptions,
    dataLabel: 'displayLabel',
    dataValue: 'id',
    placeholder: 'Select Supplier',
    isSearchable: true
  },
  {
    label: 'Acquisition Date From',
    name: 'AcquisitionDateFrom',
    type: 'datePicker'
  },
  {
    label: 'Acquisition Date To',
    name: 'AcquisitionDateTo',
    type: 'datePicker'
  },
  // Location filter hidden for now (kept for when it is needed again).
  // {
  //   label: 'Location',
  //   name: 'Location',
  //   type: 'text',
  //   placeholder: 'Location'
  // },
  {
    label: 'Status',
    name: 'Status',
    type: 'dropdown',
    options: statusOptions,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'Select Status',
    isSearchable: true
  },
  ...(isConsolidated
    ? [
        {
          label: 'Branches',
          name: 'branchIds',
          type: 'searchableMultiselectDropdown',
          options: branchOptions,
          defaultAllSelect: true,
          // Live selection, so the page can offer a lone branch's currency.
          onChangeCustom: onBranchesChange
        }
      ]
    : []),
  {
    label: 'Currency',
    name: 'currencyCode',
    type: 'radioGroup',
    options: currencyOptions,
    dataLabel: 'label',
    dataValue: 'value',
    col: { xs: 12, md: 6, lg: 4, xl: 3 }
  }
];
