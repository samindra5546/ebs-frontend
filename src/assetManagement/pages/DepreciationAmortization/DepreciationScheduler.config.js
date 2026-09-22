// --- other modules ---
import {
  dateFormatter,
  formatDateWithTime12H
} from '@accounting/utilities/acc_dateFormatter';

// Fixed enum — small, stable option set, not backend dropdown-driven
// (same convention as the Tangible/Intangible Type field in AssetGroupCreate).
// NOTE: numeric id confirmed via sample payload (runType: 1) for the FIRST
// option only — the remaining ids are a guess at enum order pending backend
// confirmation.
// export const RUN_TYPE_OPTIONS = [
//   { id: 1, name: 'Monthly' },
//   { id: 2, name: 'Quarterly' },
//   { id: 3, name: 'Yearly' }
// ];

export const RUN_STATUS_OPTIONS = [
  { id: '', name: 'All' },
  { id: 'Success', name: 'Success' },
  { id: 'Failed', name: 'Failed' },
  { id: 'Running', name: 'Running' },
  { id: 'Scheduled', name: 'Scheduled' }
];

export const getRunSchedulerFields = (assetGroupOptions = []) => [
  // {
  //   label: 'Run Type',
  //   name: 'runType',
  //   type: 'dropdown',
  //   options: RUN_TYPE_OPTIONS,
  //   dataLabel: 'name',
  //   dataValue: 'id',
  //   placeholder: 'Select Run Type',
  //   required: true
  // },
  // {
  //   label: 'From Date',
  //   name: 'periodStart',
  //   type: 'datePicker',
  //   placeholder: 'Select From Date',
  //   required: true
  // },
  // {
  //   label: 'To Date',
  //   name: 'periodEnd',
  //   type: 'datePicker',
  //   placeholder: 'Select To Date',
  //   required: true
  // },
  {
    label: 'Asset Group',
    name: 'assetGroupIds',
    type: 'searchableMultiselectDropdown',
    options: assetGroupOptions,
    overrideStrings: {
      selectSomeItems: 'Select Asset Group',
      allItemsAreSelected: 'All are selected'
    },
    required: true
  }
];

export const VOUCHER_NO_PLACEHOLDER = 'XXXX-XXXX-XXXX';

export const buildAssetGroupOptions = (assetGroups = []) =>
  assetGroups.map((group) => ({
    label: group?.assetGroupName,
    value: group?.id
  }));

export const buildSchedulerPayload = (formData) => ({
  assetGroupIds: (formData?.assetGroupIds ?? [])
    .map((option) => option?.value)
    .filter(Boolean)
});

export const mapVoucherLines = (voucher) =>
  (voucher?.lines ?? []).map((line) => {
    const drAmount = Number(line?.drAmount) || 0;
    const crAmount = Number(line?.crAmount) || 0;
    const isDebitAmount = drAmount > 0;
    return {
      chartOfAccountNo: line?.accountNumber,
      chartofAccountName: line?.accountName,
      drCrAmount: isDebitAmount ? drAmount : -crAmount,
      accountParticular: line?.remarks,
      isDebitAmount
    };
  });

export const mapVoucherInfo = (voucher, { currencyCode = '', userName = '' }) => ({
  transNo: voucher?.voucherNo || VOUCHER_NO_PLACEHOLDER,
  transDate: voucher?.documentDate,
  voucherCategoryName: voucher?.voucherTypeLabel,
  postingStatus: voucher?.postingStatus === 'Posted',
  totalDrCrAmount: Number(voucher?.totalDebit) || 0,
  currencyInformationCode: currencyCode,
  currencyInformationSymbol: '',
  entryUser: voucher?.entryUser ?? userName,
  entryDate: voucher?.entryDate,
  postingUser: voucher?.postingUser ?? '',
  postingDate: voucher?.postingDate ?? ''
});

export const mapVoucherPdfRows = (voucher) =>
  (voucher?.lines ?? []).map((line) => ({
    accNo: line?.accountNumber,
    accName: line?.accountName,
    accountParticular: line?.remarks,
    drAmount: Number(line?.drAmount) || 0,
    crAmount: Number(line?.crAmount) || 0
  }));

export const mapVoucherPdfInfo = (voucher, context) => ({
  ...mapVoucherInfo(voucher, context),
  genParticular: voucher?.narration ?? ''
});

export const sumVoucherTotalDebit = (vouchers = []) =>
  vouchers.reduce((total, voucher) => total + (Number(voucher?.totalDebit) || 0), 0);

export const buildVoucherPeriodLabel = (voucher) => {
  const start = dateFormatter(voucher?.periodStart);
  const end = dateFormatter(voucher?.documentDate);
  if (start && end) return `${start} - ${end}`;
  return start || end || '';
};

export const getRunHistorySearchFields = () => [
  {
    label: 'Run ID',
    name: 'RunId',
    type: 'text',
    placeholder: 'Search by Run ID'
  },
  { label: 'From Date', name: 'FromDate', type: 'datePicker' },
  { label: 'To Date', name: 'ToDate', type: 'datePicker' },
  {
    label: 'Status',
    name: 'Status',
    type: 'dropdown',
    options: RUN_STATUS_OPTIONS,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'All'
  }
];

export const runHistoryHeadings = [
  { label: 'Run ID', key: 'runCode' },
  { label: 'Period', key: 'periodLabel' },
  {
    label: 'Run Date/Time',
    key: 'runStartedAt',
    render: (value) => formatDateWithTime12H(value)
  },
  { label: 'Method', key: 'methodLabel' },
  {
    label: 'Assets Processed',
    key: 'assetsProcessed',
    className: 'text-center'
  },
  {
    label: 'Total Depreciation',
    key: 'totalDepreciation',
    className: 'text-end'
  },
  { label: 'Status', key: 'statusName', className: 'text-center' }
];

export const runHistoryExportColumns = (item) => ({
  'Run ID': item?.runCode,
  Period: item?.periodLabel,
  'Run Date/Time': formatDateWithTime12H(item?.runStartedAt),
  Method: item?.methodLabel,
  'Assets Processed': item?.assetsProcessed,
  'Total Depreciation': item?.totalDepreciation,
  Status: item?.statusName
});
