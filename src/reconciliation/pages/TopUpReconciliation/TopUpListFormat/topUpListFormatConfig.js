// --- third-party packages ---
import * as yup from 'yup';

// --- other modules ---
import {
  dateFormatter,
  formatDateWithTime12H
} from '@accounting/utilities/acc_dateFormatter';

// --- local ---
import { formatAmount } from '../utils/topUpDisplay';
import {
  rowSettingsSchema,
  appendFormValues,
  hasValue,
  numberOrNull,
  textOrNull
} from '../utils/topUpFormat';

export const TOPUP_LIST_FORMAT_PATH = '/topup-reconciliation-format';
export const TOPUP_LIST_FORMAT_TYPE = 1;

export const toListRoles = (fields) =>
  (Array.isArray(fields) ? fields : [])
    .filter((item) => item?.field)
    .map((item) => ({
      key: `columns.${item.field}`,
      previewField: item.field,
      label: item.label ?? item.field,
      required: Boolean(item.required)
    }));

export const TOPUP_LIST_DEFAULT_VALUES = {
  formatType: TOPUP_LIST_FORMAT_TYPE,
  name: '',
  sheetIndex: '0',
  headerRowNumber: '1',
  dataStartRowNumber: '2',
  dateFormats: '',
  statusValues: '',
  columns: {},
  isActive: true,
  file: []
};

export const topUpListFormatSchema = yup.object({
  formatType: yup.mixed().required('Select the reconciliation type'),
  name: yup
    .string()
    .nullable()
    .max(100, 'Name cannot be longer than 100 characters'),
  ...rowSettingsSchema,
  statusValues: yup
    .string()
    .nullable()
    .test(
      'required-with-status',
      'Enter the accepted status values',
      function check(value) {
        return !hasValue(this.parent?.columns?.Status) || hasValue(value);
      }
    ),
  file: yup
    .array()
    .min(1, 'A sample top-up list file is required to preview')
    .required('A sample top-up list file is required to preview')
});

const cleanColumns = (columns) =>
  Object.fromEntries(
    Object.entries(columns ?? {})
      .map(([field, title]) => [field, textOrNull(title)])
      .filter(([, title]) => title)
  );

export const toTopUpListFormValues = (format) => ({
  ...TOPUP_LIST_DEFAULT_VALUES,
  formatType: format?.formatType ?? TOPUP_LIST_FORMAT_TYPE,
  name: format?.name ?? '',
  sheetIndex: String(format?.sheetIndex ?? 0),
  headerRowNumber: hasValue(format?.headerRowNumber)
    ? String(format.headerRowNumber)
    : TOPUP_LIST_DEFAULT_VALUES.headerRowNumber,
  dataStartRowNumber: hasValue(format?.dataStartRowNumber)
    ? String(format.dataStartRowNumber)
    : TOPUP_LIST_DEFAULT_VALUES.dataStartRowNumber,
  dateFormats: format?.dateFormats ?? '',
  statusValues: format?.statusValues ?? '',
  columns: { ...(format?.columns ?? format?.columnMap ?? {}) },
  isActive: format?.isActive !== false
});

export const toTopUpListPayload = (values, id = null) => {
  const columns = cleanColumns(values?.columns);
  return {
    id: id ?? null,
    formatType: Number(values?.formatType) || TOPUP_LIST_FORMAT_TYPE,
    name: textOrNull(values?.name),
    sheetIndex: numberOrNull(values?.sheetIndex) ?? 0,
    headerRowNumber: numberOrNull(values?.headerRowNumber),
    dataStartRowNumber: numberOrNull(values?.dataStartRowNumber),
    dateFormats: textOrNull(values?.dateFormats),
    statusValues: columns.Status ? textOrNull(values?.statusValues) : null,
    columns,
    isActive: Boolean(values?.isActive)
  };
};

export const toTopUpListPreviewBody = (values) => {
  const payload = toTopUpListPayload(values);
  const body = appendFormValues(new FormData(), {
    FormatType: payload.formatType,
    SheetIndex: payload.sheetIndex,
    HeaderRowNumber: payload.headerRowNumber,
    DataStartRowNumber: payload.dataStartRowNumber,
    DateFormats: payload.dateFormats,
    StatusValues: payload.statusValues
  });
  Object.entries(payload.columns).forEach(([field, title]) =>
    body.append(`Columns[${field}]`, title)
  );
  return body;
};

export const topUpListFigures = (data) => [
  { label: 'Rows Read', value: data?.totalRowsRead?.toLocaleString?.() },
  { label: 'Rows Stored', value: data?.totalLinesImported?.toLocaleString?.() },
  {
    label: 'Accepted Top-ups',
    value: data?.acceptedLineCount?.toLocaleString?.()
  },
  { label: 'Rows Skipped', value: data?.totalRowsSkipped?.toLocaleString?.() },
  {
    label: 'Period',
    value: [data?.dateFrom, data?.dateTo]
      .map((value) => dateFormatter(value))
      .filter(Boolean)
      .join(' to ')
  },
  { label: 'Requested', value: formatAmount(data?.totalRequestedAmount, '') },
  { label: 'Charge', value: formatAmount(data?.totalChargeAmount, '') },
  { label: 'Top-up Amount', value: formatAmount(data?.totalTopUpAmount, '') }
];

export const TOPUP_LIST_SAMPLE_COLUMNS = [
  { key: 'depositReference', label: 'Deposit Ref.' },
  { key: 'adminReference', label: 'Admin Ref.' },
  { key: 'agencyCode', label: 'Agent Code' },
  { key: 'agentName', label: 'Agent Name' },
  {
    key: 'createdOn',
    label: 'Created On',
    format: (value) => formatDateWithTime12H(value)
  },
  {
    key: 'approvedOn',
    label: 'Approved On',
    format: (value) => formatDateWithTime12H(value)
  },
  {
    key: 'requestedAmount',
    label: 'Requested',
    align: 'end',
    format: (value) => formatAmount(value, '')
  },
  {
    key: 'chargeAmount',
    label: 'Charge',
    align: 'end',
    format: (value) => formatAmount(value, '')
  },
  {
    key: 'topUpAmount',
    label: 'Top-up Amount',
    align: 'end',
    format: (value) => formatAmount(value, '')
  },
  { key: 'status', label: 'Status' }
];
