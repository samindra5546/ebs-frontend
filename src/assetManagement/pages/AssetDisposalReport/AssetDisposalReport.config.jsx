// --- other modules ---
import formatDate from '@accounting/utils/formatDate';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import {
  getEnumName,
  nameWithCode
} from '../AssetDisposal/AssetDisposal.config';
import { toAmount } from '../AssetMaintenance/AssetMaintenance.config';

// ============================================================
// Asset Disposal Report - GET api/AssetReport/Disposal
// ============================================================
// One row per disposed UNIT. A disposal of several units comes back as several
// rows that repeat the disposal's own fields (code, date, method, customer,
// voucher) - and also its disposal-level `saleValue` / `gainLossAmount`.
//
// The money columns are therefore the UNIT figures: totalCost,
// accumulatedDepreciation, writtenDownValue, `unitShareOfSaleValue` and
// `unitGainLoss` (= unit share - WDV). Showing the disposal-level saleValue /
// gainLossAmount per row would repeat it once per unit, so a column sum would
// overstate it. The footer uses the response's own `totals`, which cover the
// whole filtered result rather than the visible page.
// ============================================================

const dash = (value) =>
  value === null || value === undefined || value === '' ? '-' : value;

const money = (value) => amountFormatter(toAmount(value));

// Loss in red; the sign is kept, so it never relies on colour alone.
const GainLossCell = ({ value }) => (
  <span className={toAmount(value) < 0 ? 'text-danger' : undefined}>
    {money(value)}
  </span>
);

const methodName = (row, methodOptions) =>
  row?.disposalMethodName ||
  getEnumName(methodOptions, row?.disposalMethod) ||
  '';

// Only a Sale has a payment type; Scrap / Donation / WriteOff come back null.
const paymentTypeName = (row, paymentTypeOptions) =>
  row?.paymentTypeName ||
  getEnumName(paymentTypeOptions, row?.paymentType) ||
  '';

const amountColumn = (header, accessorKey) => ({
  header,
  accessorKey,
  cell: ({ getValue }) => money(getValue()),
  size: 130,
  meta: { align: 'right' }
});

const dateColumn = (header, accessorKey) => ({
  header,
  accessorKey,
  cell: ({ getValue }) => formatDate(getValue()) || '-',
  size: 110,
  meta: { align: 'center' }
});

export const getColumns = ({
  page,
  size,
  methodOptions = [],
  paymentTypeOptions = []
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
  { header: 'Disposal Code', accessorKey: 'disposalCode', size: 120 },
  dateColumn('Disposal Date', 'disposalDate'),
  {
    header: 'Asset',
    id: 'asset',
    accessorFn: (row) => nameWithCode(row?.assetName, row?.assetCode)
  },
  { header: 'Unit', accessorKey: 'unitCode', size: 140 },
  {
    header: 'Serial / Model',
    accessorKey: 'serialOrModelNo',
    cell: ({ getValue }) => dash(getValue())
  },
  { header: 'Asset Group', accessorKey: 'assetGroupName' },
  {
    header: 'Method',
    id: 'disposalMethod',
    accessorFn: (row) => methodName(row, methodOptions),
    size: 100,
    meta: { align: 'center' }
  },
  {
    header: 'Payment Type',
    id: 'paymentType',
    accessorFn: (row) => paymentTypeName(row, paymentTypeOptions),
    cell: ({ getValue }) => dash(getValue()),
    size: 120,
    meta: { align: 'center' }
  },
  {
    header: 'Customer',
    id: 'customer',
    accessorFn: (row) => nameWithCode(row?.customerName, row?.customerCode),
    cell: ({ getValue }) => dash(getValue())
  },
  dateColumn('Acquisition Date', 'acquisitionDate'),
  amountColumn('Cost', 'totalCost'),
  amountColumn('Accum. Depreciation', 'accumulatedDepreciation'),
  amountColumn('Written Down Value', 'writtenDownValue'),
  amountColumn('Sale Value (Unit Share)', 'unitShareOfSaleValue'),
  {
    header: 'Gain / (Loss)',
    accessorKey: 'unitGainLoss',
    cell: ({ getValue }) => <GainLossCell value={getValue()} />,
    size: 130,
    meta: { align: 'right' }
  },
  {
    header: 'Voucher No',
    accessorKey: 'voucherDocumentNumber',
    cell: ({ getValue }) => dash(getValue()),
    size: 150
  },
  {
    header: 'Reason',
    accessorKey: 'disposalReason',
    cell: ({ getValue }) => dash(getValue())
  }
];

const plural = (count, word) =>
  `${count} ${word}${Number(count) === 1 ? '' : 's'}`;

const totalsLabel = (totals) =>
  `${plural(totals?.units ?? 0, 'unit')} in ${plural(totals?.disposals ?? 0, 'disposal')}`;

/**
 * The DataTable footer: keys are column ids. Built from the response's own
 * `totals`, so it is the grand total of every row the filters match - not a
 * sum of the visible page.
 */
export const buildFooterRows = (totals) =>
  totals
    ? [
        {
          disposalCode: 'Grand Total',
          asset: totalsLabel(totals),
          totalCost: money(totals.totalCost),
          accumulatedDepreciation: money(totals.totalAccumulatedDepreciation),
          writtenDownValue: money(totals.totalWrittenDownValue),
          unitShareOfSaleValue: money(totals.totalSaleValue),
          unitGainLoss: <GainLossCell value={totals.totalGainLoss} />
        }
      ]
    : [];

const registrationPlaceholder = (hasAssetGroup, isLoading) => {
  if (!hasAssetGroup) return 'Select asset group first';
  return isLoading ? 'Loading...' : 'Select Asset Registration';
};

const unitPlaceholder = (hasRegistration, isLoading) => {
  if (!hasRegistration) return 'Select asset registration first';
  return isLoading ? 'Loading...' : 'Select Asset';
};

// Names match the AssetDisposalReport query params in swagger. Asset Group ->
// Asset Registration -> Asset behaves exactly as on the Asset Maintenance
// Report: Asset Name is a free-text search until an asset is picked, then
// shows that asset's name, locked.
export const getSearchFields = ({
  assetGroupOptions = [],
  registrationOptions = [],
  unitOptions = [],
  methodOptions = [],
  paymentTypeOptions = [],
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
  // Backend free-text `Search`. Verified on dev 2026-10-07: it matches CODES
  // only - unit code, disposal code, asset code, voucher number - partial and
  // case-insensitive (`0001`, `tnt-000006-0001`). Names, customer, serial,
  // group and reason do NOT match, so the placeholder says what does.
  //
  // BACKEND GAP (reported 2026-10-07): `totals` follow the search for units /
  // cost / accum. depreciation / WDV, but `totalSaleValue` / `totalGainLoss`
  // are summed per DISPOSAL. A filter matching only some of a disposal's
  // units (e.g. one unit code) therefore shows that disposal's WHOLE sale
  // value and gain/loss in the footer - TNT-000006-0001 gives 500.00 /
  // -290,872.28 against the row's 167.22 / -97,278.48. Unfiltered (or
  // whole-disposal) results are unaffected. The footer shows what the backend
  // sends ("what we get we show"); the fix is to sum unitShareOfSaleValue /
  // unitGainLoss over the matched units.
  {
    label: 'Search',
    name: 'Search',
    type: 'text',
    placeholder: 'Unit / disposal / asset code or voucher no.'
  },
  {
    label: 'Asset Group',
    name: 'AssetGroupId',
    type: 'dropdown',
    options: assetGroupOptions,
    dataLabel: 'assetGroupName',
    dataValue: 'id',
    placeholder: 'Select Asset Group',
    isSearchable: true,
    clearOnChange: ['AssetRegistrationId', 'AssetRegistrationDetailId']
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
    label: 'Disposal Method',
    name: 'DisposalMethod',
    type: 'dropdown',
    options: methodOptions,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'Select Disposal Method',
    isSearchable: true
  },
  {
    label: 'Payment Type',
    name: 'PaymentType',
    type: 'dropdown',
    options: paymentTypeOptions,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'Select Payment Type',
    isSearchable: true
  },
  {
    label: 'Disposal Date From',
    name: 'DisposalDateFrom',
    type: 'datePicker'
  },
  {
    label: 'Disposal Date To',
    name: 'DisposalDateTo',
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

const excelAmount = (key, label, width = 16) => ({
  key,
  label,
  format: '#,##0.00',
  width,
  render: (row) => toAmount(row?.[key])
});

export const getExcelDecoration = ({
  methodOptions = [],
  paymentTypeOptions = []
} = {}) => [
  { key: 'disposalCode', label: 'Disposal Code', width: 14 },
  {
    key: 'disposalDate',
    label: 'Disposal Date',
    width: 14,
    align: 'center',
    render: (row) => formatDate(row?.disposalDate) || ''
  },
  {
    key: 'asset',
    label: 'Asset',
    width: 26,
    render: (row) => nameWithCode(row?.assetName, row?.assetCode)
  },
  { key: 'unitCode', label: 'Unit', width: 18 },
  { key: 'serialOrModelNo', label: 'Serial / Model', width: 16 },
  { key: 'assetGroupName', label: 'Asset Group', width: 20 },
  { key: 'location', label: 'Location', width: 16 },
  {
    key: 'disposalMethod',
    label: 'Method',
    width: 12,
    align: 'center',
    render: (row) => methodName(row, methodOptions)
  },
  {
    key: 'paymentType',
    label: 'Payment Type',
    width: 14,
    align: 'center',
    render: (row) => paymentTypeName(row, paymentTypeOptions)
  },
  {
    key: 'customer',
    label: 'Customer',
    width: 26,
    render: (row) => nameWithCode(row?.customerName, row?.customerCode)
  },
  {
    key: 'acquisitionDate',
    label: 'Acquisition Date',
    width: 15,
    align: 'center',
    render: (row) => formatDate(row?.acquisitionDate) || ''
  },
  excelAmount('totalCost', 'Cost', 15),
  excelAmount('accumulatedDepreciation', 'Accum. Depreciation', 19),
  excelAmount('writtenDownValue', 'Written Down Value', 18),
  excelAmount('unitShareOfSaleValue', 'Sale Value (Unit Share)', 21),
  excelAmount('unitGainLoss', 'Gain / (Loss)', 16),
  { key: 'voucherDocumentNumber', label: 'Voucher No', width: 20 },
  { key: 'disposalReason', label: 'Reason', width: 28 }
];

/** The Excel grand-total row: keys are decoration keys, amounts as numbers. */
export const buildExcelTotalRow = (totals) => ({
  disposalCode: 'Grand Total',
  asset: totalsLabel(totals),
  totalCost: toAmount(totals?.totalCost),
  accumulatedDepreciation: toAmount(totals?.totalAccumulatedDepreciation),
  writtenDownValue: toAmount(totals?.totalWrittenDownValue),
  unitShareOfSaleValue: toAmount(totals?.totalSaleValue),
  unitGainLoss: toAmount(totals?.totalGainLoss)
});
