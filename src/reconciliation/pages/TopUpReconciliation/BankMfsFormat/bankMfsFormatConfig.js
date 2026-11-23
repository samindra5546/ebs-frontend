// --- third-party packages ---
import * as yup from 'yup';

// --- other modules ---
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';

// --- local ---
import { formatAmount } from '../utils/topUpDisplay';
import {
  rowSettingsSchema,
  appendFormValues,
  numberOrNull,
  textOrNull
} from '../utils/topUpFormat';

export const BANK_MFS_FORMAT_PATH = '/topup-bank-statement-format';

export const BANK_MFS_COLUMN_ROLES = [
  {
    key: 'dateColumn',
    previewField: 'DateColumn',
    label: 'Date',
    required: true
  },
  {
    key: 'referenceColumn',
    previewField: 'ReferenceColumn',
    label: 'Reference',
    required: true
  },
  {
    key: 'depositColumn',
    previewField: 'DepositColumn',
    label: 'Deposit',
    required: true
  },
  {
    key: 'chargeColumn',
    previewField: 'ChargeColumn',
    label: 'Charge'
  },
  {
    key: 'withdrawColumn',
    previewField: 'WithdrawColumn',
    label: 'Withdraw'
  },
  {
    key: 'balanceColumn',
    previewField: 'BalanceColumn',
    label: 'Balance'
  },
  {
    key: 'descriptionColumn',
    previewField: 'DescriptionColumn',
    label: 'Description'
  },
  {
    key: 'valueDateColumn',
    previewField: 'ValueDateColumn',
    label: 'Value Date'
  },
  {
    key: 'secondaryDescriptionColumn',
    previewField: 'SecondaryDescriptionColumn',
    label: 'Second Description'
  },
  {
    key: 'statusColumn',
    previewField: 'StatusColumn',
    label: 'Status'
  }
];

const COLUMN_KEYS = BANK_MFS_COLUMN_ROLES.map((role) => role.key);

export const BANK_MFS_DEFAULT_VALUES = {
  bankId: '',
  sheetIndex: '0',
  headerRowNumber: '1',
  dataStartRowNumber: '2',
  dateFormats: '',
  ...Object.fromEntries(COLUMN_KEYS.map((key) => [key, ''])),
  statusValues: '',
  isActive: true,
  file: []
};

export const bankMfsFormatSchema = yup.object({
  bankId: yup.string().trim().required('Select the bank or MFS'),
  ...rowSettingsSchema,
  statusValues: yup
    .string()
    .nullable()
    .when('statusColumn', {
      is: (value) => Boolean(value?.trim()),
      then: (schema) =>
        schema.trim().required('Enter the accepted status values')
    }),
  file: yup
    .array()
    .min(1, 'A sample statement file is required to preview')
    .required('A sample statement file is required to preview')
});

export const toBankMfsFormValues = (format) => {
  const values = { ...BANK_MFS_DEFAULT_VALUES };
  Object.keys(BANK_MFS_DEFAULT_VALUES).forEach((key) => {
    if (key === 'file' || key === 'isActive') return;
    const value = format?.[key];
    if (value !== null && value !== undefined) values[key] = String(value);
  });
  values.isActive = format?.isActive !== false;
  return values;
};

export const toBankMfsPayload = (values, id = null) => ({
  id: id ?? null,
  bankId: textOrNull(values?.bankId) ?? '',
  sheetIndex: numberOrNull(values?.sheetIndex) ?? 0,
  headerRowNumber: numberOrNull(values?.headerRowNumber),
  dataStartRowNumber: numberOrNull(values?.dataStartRowNumber),
  dateFormats: textOrNull(values?.dateFormats),
  ...Object.fromEntries(
    COLUMN_KEYS.map((key) => [key, textOrNull(values?.[key])])
  ),
  dateColumn: textOrNull(values?.dateColumn) ?? '',
  referenceColumn: textOrNull(values?.referenceColumn) ?? '',
  depositColumn: textOrNull(values?.depositColumn) ?? '',
  statusValues: textOrNull(values?.statusColumn)
    ? textOrNull(values?.statusValues)
    : null,
  isActive: Boolean(values?.isActive)
});

const pascal = (key) => `${key.charAt(0).toUpperCase()}${key.slice(1)}`;

export const toBankMfsPreviewBody = (values) => {
  const payload = toBankMfsPayload(values);
  delete payload.id;
  delete payload.isActive;
  return appendFormValues(
    new FormData(),
    Object.fromEntries(
      Object.entries(payload).map(([key, value]) => [pascal(key), value])
    )
  );
};

export const bankMfsFigures = (data) => [
  { label: 'Rows Read', value: data?.totalRowsRead?.toLocaleString?.() },
  { label: 'Rows Stored', value: data?.totalLinesImported?.toLocaleString?.() },
  { label: 'Deposit Lines', value: data?.depositLineCount?.toLocaleString?.() },
  { label: 'Rows Skipped', value: data?.totalRowsSkipped?.toLocaleString?.() },
  {
    label: 'Statement Period',
    value: [data?.statementDateFrom, data?.statementDateTo]
      .map((value) => dateFormatter(value))
      .filter(Boolean)
      .join(' to ')
  },
  { label: 'Total Deposit', value: formatAmount(data?.totalDeposit, '') },
  { label: 'Total Withdraw', value: formatAmount(data?.totalWithdraw, '') },
  {
    label: 'Total Charge',
    value: formatAmount(data?.totalCharge, '') || 'No charge column'
  }
];

export const BANK_MFS_SAMPLE_COLUMNS = [
  {
    key: 'transactionDate',
    label: 'Date',
    format: (value) => dateFormatter(value)
  },
  { key: 'reference', label: 'Reference' },
  { key: 'description', label: 'Description' },
  {
    key: 'depositAmount',
    label: 'Deposit',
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
    key: 'withdrawAmount',
    label: 'Withdraw',
    align: 'end',
    format: (value) => formatAmount(value, '')
  },
  {
    key: 'runningBalance',
    label: 'Balance',
    align: 'end',
    format: (value) => formatAmount(value, '')
  },
  { key: 'status', label: 'Status' }
];
