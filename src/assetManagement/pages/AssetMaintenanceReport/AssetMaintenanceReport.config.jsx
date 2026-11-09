// --- other modules ---
import formatDate from '@accounting/utils/formatDate';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import {
  StatusPill,
  getEnumName,
  nameWithCode,
  toAmount,
  workOrderTone
} from '../AssetMaintenance/AssetMaintenance.config';

export const PDF_HEADER = [
  'Request ID',
  'Asset Sub Group',
  'Category',
  'Location',
  'Type',
  'Vendor',
  'Technician',
  'Maint. Date',
  'Next Maint.',
  'Estimated',
  'Actual',
  'Spare Parts',
  'Total',
  'Warranty',
  'Work Order'
  // 'Status'
];

// Same sizing rule as AssetDetailsReport: the free-text columns (asset,
// category, location, vendor, technician) take pdfMake's '*' so they absorb
// whatever is left after the fixed ones and can never push the table past the
// margin. pdfMake only accepts a plain '*' — a weighted '2*' throws.
export const PDF_COLUMN_WIDTHS = [
  45, // Request ID
  '*', // Asset
  '*', // Category
  '*', // Location
  40, // Type
  '*', // Vendor
  '*', // Technician
  45, // Maint. Date
  45, // Next Maint.
  45, // Estimated
  45, // Actual
  45, // Spare Parts
  45, // Total
  45, // Warranty
  45 // Work Order
  // 42 // Status
];

export const getColumns = ({
  page,
  size,
  maintenanceTypeOptions = [],
  warrantyStatusOptions = []
}) => [
  {
    header: 'SL',
    accessorKey: 'sl',
    size: 50,
    cell: ({ row }) => row.index + 1 + size * (page - 1),
    enableSorting: false,
    enableGlobalFilter: false,
    enableColumnFilter: false
  },
  { header: 'Request ID', accessorKey: 'requestId', size: 110 },
  {
    header: 'Asset Sub Group',
    id: 'asset',
    accessorFn: (row) => nameWithCode(row?.assetName, row?.assetCode)
  },
  { header: 'Category', accessorKey: 'category' },
  { header: 'Location', accessorKey: 'location' },
  {
    header: 'Type',
    id: 'maintenanceType',
    accessorFn: (row) =>
      row?.maintenanceTypeName ||
      getEnumName(maintenanceTypeOptions, row?.maintenanceType) ||
      '',
    size: 110
  },
  { header: 'Vendor', accessorKey: 'vendor' },
  { header: 'Technician', accessorKey: 'technician' },
  {
    header: 'Maint. Date',
    accessorKey: 'maintenanceDate',
    cell: ({ getValue }) => formatDate(getValue()) || '-',
    size: 110,
    meta: { align: 'center' }
  },
  {
    header: 'Next Maint.',
    accessorKey: 'nextMaintenanceDate',
    cell: ({ getValue }) => formatDate(getValue()) || '-',
    size: 110,
    meta: { align: 'center' }
  },
  {
    header: 'Estimated',
    accessorKey: 'estimatedCost',
    cell: ({ getValue }) => amountFormatter(toAmount(getValue())),
    meta: { align: 'right' }
  },
  {
    header: 'Actual',
    accessorKey: 'actualCost',
    cell: ({ getValue }) => amountFormatter(toAmount(getValue())),
    meta: { align: 'right' }
  },
  {
    header: 'Spare Parts',
    accessorKey: 'sparePartsCost',
    cell: ({ getValue }) => amountFormatter(toAmount(getValue())),
    meta: { align: 'right' }
  },
  {
    header: 'Total',
    accessorKey: 'totalCost',
    cell: ({ getValue }) => amountFormatter(toAmount(getValue())),
    meta: { align: 'right' }
  },
  {
    header: 'Warranty',
    id: 'warrantyStatus',
    accessorFn: (row) =>
      row?.warrantyStatusName ||
      getEnumName(warrantyStatusOptions, row?.warrantyStatus) ||
      '',
    size: 120,
    meta: { align: 'center' }
  },
  {
    header: 'Work Order',
    id: 'workOrder',
    accessorFn: (row) => row?.workOrder ?? '',
    cell: ({ row, getValue }) => (
      <StatusPill tone={workOrderTone(row?.original?.workOrderStatus)}>
        {getValue()}
      </StatusPill>
    ),
    size: 120,
    meta: { align: 'center' }
  }
  //   {
  //     header: 'Status',
  //     id: 'status',
  //     accessorFn: (row) => row?.statusName ?? '',
  //     cell: ({ row, getValue }) => (
  //       <StatusPill tone={statusTone(row?.original?.status)}>
  //         {getValue()}
  //       </StatusPill>
  //     ),
  //     size: 120,
  //     meta: { align: 'center' }
  //   }
];

const registrationPlaceholder = (hasAssetGroup, isLoading) => {
  if (!hasAssetGroup) return 'Select asset group first';
  return isLoading ? 'Loading...' : 'Select Asset Registration';
};

const unitPlaceholder = (hasRegistration, isLoading) => {
  if (!hasRegistration) return 'Select asset registration first';
  return isLoading ? 'Loading...' : 'Select Asset';
};

// Names match the AssetMaintenanceReport query params in swagger.
export const getSearchFields = ({
  assetGroupOptions = [],
  registrationOptions = [],
  unitOptions = [],
  maintenanceTypeOptions = [],
  workOrderStatusOptions = [],
  warrantyStatusOptions = [],
  vendorOptions = [],
  vendorLoading = false,
  vendorPlaceholder = 'Select asset group first',
  hasVendorGl = false,
  registrationLoading = false,
  unitLoading = false,
  hasAssetGroup = false,
  hasRegistration = false,
  selectedAssetName = '',
  onCascadeSelect = () => {},
  isConsolidated = false,
  branchOptions = [],
  currencyOptions = [],
  onBranchesChange = () => {}
}) => [
  {
    label: 'Asset Group',
    name: 'AssetGroupId',
    type: 'dropdown',
    options: assetGroupOptions,
    dataLabel: 'assetGroupName',
    dataValue: 'id',
    placeholder: 'Select Asset Group',
    isSearchable: true,
    clearOnChange: [
      'AssetRegistrationId',
      'AssetRegistrationDetailId',
      'ServiceVendor'
    ]
  },
  {
    label: 'Asset Registration',
    name: 'AssetRegistrationId',
    type: 'searchableDropdown',
    options: registrationOptions,
    labelKey: 'displayLabel',
    valueKey: 'id',
    placeholder: registrationPlaceholder(hasAssetGroup, registrationLoading),
    readOnly: !hasAssetGroup,
    isClearable: true,
    optionMaxWidth: '100%',
    clearOnChange: ['AssetRegistrationDetailId'],
    onChangeHandler: (option) =>
      onCascadeSelect('AssetRegistrationId', { id: option?.id })
  },
  {
    label: 'Asset',
    name: 'AssetRegistrationDetailId',
    type: 'searchableDropdown',
    options: unitOptions,
    labelKey: 'label',
    valueKey: 'value',
    placeholder: unitPlaceholder(hasRegistration, unitLoading),
    readOnly: !hasRegistration,
    isClearable: true,
    optionMaxWidth: '100%',
    onChangeHandler: (option) =>
      onCascadeSelect('AssetRegistrationDetailId', { id: option?.value })
  },
  {
    label: 'Asset Name',
    name: 'AssetName',
    type: 'text',
    placeholder: 'Search',
    ...(selectedAssetName
      ? { value: selectedAssetName, disabled: true, readOnly: true }
      : {})
  },
  {
    label: 'Maintenance Type',
    name: 'MaintenanceType',
    type: 'dropdown',
    options: maintenanceTypeOptions,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'Select Maintenance Type',
    isSearchable: true
  },
  {
    label: 'Work Order Status',
    name: 'WorkOrderStatus',
    type: 'dropdown',
    options: workOrderStatusOptions,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'Select Work Order Status',
    isSearchable: true
  },
  {
    label: 'Warranty Status',
    name: 'WarrantyStatus',
    type: 'dropdown',
    options: warrantyStatusOptions,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'Select Warranty Status',
    isSearchable: true
  },
  {
    label: 'Supplier',
    name: 'ServiceVendor',
    type: 'searchableDropdown',
    options: vendorOptions,
    labelKey: 'displayLabel',
    valueKey: 'id',
    isLoading: vendorLoading,
    readOnly: !hasVendorGl,
    placeholder: vendorPlaceholder,
    isClearable: true,
    optionMaxWidth: '100%'
  },
  {
    label: 'Maintenance Date From',
    name: 'MaintenanceDateFrom',
    type: 'datePicker'
  },
  {
    label: 'Maintenance Date To',
    name: 'MaintenanceDateTo',
    type: 'datePicker'
  },
  // Like Trial Balance: Currency is always offered, Branches only for a
  // consolidated branch (any other branch searches its own branch id).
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

export const EXCEL_DECORATION = [
  { key: 'requestId', label: 'Request ID', width: 14 },
  {
    key: 'assetName',
    label: 'Asset Sub Group',
    width: 26,
    render: (row) => nameWithCode(row?.assetName, row?.assetCode)
  },
  { key: 'category', label: 'Category', width: 20 },
  { key: 'location', label: 'Location', width: 18 },
  {
    key: 'maintenanceTypeName',
    label: 'Type',
    width: 14,
    align: 'center'
  },
  { key: 'vendor', label: 'Vendor', width: 20 },
  { key: 'technician', label: 'Technician', width: 18 },
  {
    key: 'maintenanceDate',
    label: 'Maintenance Date',
    width: 16,
    align: 'center',
    render: (row) => formatDate(row?.maintenanceDate) || ''
  },
  {
    key: 'nextMaintenanceDate',
    label: 'Next Maintenance',
    width: 16,
    align: 'center',
    render: (row) => formatDate(row?.nextMaintenanceDate) || ''
  },
  {
    key: 'estimatedCost',
    label: 'Estimated Cost',
    format: '#,##0.00',
    width: 15,
    render: (row) => toAmount(row?.estimatedCost)
  },
  {
    key: 'actualCost',
    label: 'Actual Cost',
    format: '#,##0.00',
    width: 15,
    render: (row) => toAmount(row?.actualCost)
  },
  {
    key: 'sparePartsCost',
    label: 'Spare Parts Cost',
    format: '#,##0.00',
    width: 16,
    render: (row) => toAmount(row?.sparePartsCost)
  },
  {
    key: 'totalCost',
    label: 'Total Cost',
    format: '#,##0.00',
    width: 15,
    render: (row) => toAmount(row?.totalCost)
  },
  {
    key: 'warrantyStatusName',
    label: 'Warranty',
    width: 15,
    align: 'center'
  },
  { key: 'workOrder', label: 'Work Order', width: 14, align: 'center' }
  // { key: 'statusName', label: 'Status', width: 14, align: 'center' }
];

export const toPdfRow = (item) => [
  item?.requestId ?? '',
  nameWithCode(item?.assetName, item?.assetCode),
  item?.category ?? '',
  item?.location ?? '',
  item?.maintenanceTypeName ?? '',
  item?.vendor ?? '',
  item?.technician ?? '',
  formatDate(item?.maintenanceDate) || '',
  formatDate(item?.nextMaintenanceDate) || '',
  amountFormatter(toAmount(item?.estimatedCost)),
  amountFormatter(toAmount(item?.actualCost)),
  amountFormatter(toAmount(item?.sparePartsCost)),
  amountFormatter(toAmount(item?.totalCost)),
  item?.warrantyStatusName ?? '',
  item?.workOrder ?? ''
  // item?.statusName ?? ''
];

// Same mapping AssetMaintenanceCreateOrModify uses for this endpoint — one
// entry per asset, keyed by `assetId`, labelled "Name (Code)".
