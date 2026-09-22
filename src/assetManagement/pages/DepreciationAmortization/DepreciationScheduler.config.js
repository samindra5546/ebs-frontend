import { formatDateWithTime12H } from '../../../accounting/utilities/acc_dateFormatter';

// Fixed enum — small, stable option set, not backend dropdown-driven
// (same convention as the Tangible/Intangible Type field in AssetGroupCreate).
// NOTE: numeric id confirmed via sample payload (runType: 1) for the FIRST
// option only — the remaining ids are a guess at enum order pending backend
// confirmation.
export const RUN_TYPE_OPTIONS = [
  { id: 1, name: 'Monthly' },
  { id: 2, name: 'Quarterly' },
  { id: 3, name: 'Yearly' }
];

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
    name: 'assetGroupId',
    type: 'dropdown',
    options: assetGroupOptions,
    dataLabel: 'assetGroupName',
    dataValue: 'id',
    placeholder: 'Select Asset Group',
    required: true
  }
];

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
