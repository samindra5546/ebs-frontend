// --- third-party packages ---
import * as yup from 'yup';

/**
 * The create / edit form for a bank statement format - schema, defaults, and
 * the two payloads built from it.
 *
 * Field names are the WIRE names of Swagger's BankStatementFormatRequestDto
 * (Save) and of `BankStatementFormat/Preview`'s query params, which are the
 * same set minus `id` and `isActive`. The DTO is `additionalProperties:
 * false`, so the payload is built key by key, never spread from form state.
 */

/**
 * The columns a format maps, in the order Preview's `columns[]` reports them:
 * `role` is Preview's name for it, `field` the form / DTO key. The first four
 * are required (non-nullable strings in the DTO). Shared by the form, the
 * preview's mapping list and the file grid.
 */
export const COLUMN_ROLES = [
  { role: 'date', field: 'dateColumn', label: 'Date', required: true },
  {
    role: 'description',
    field: 'descriptionColumn',
    label: 'Description',
    required: true
  },
  { role: 'withdrawal', field: 'debitColumn', label: 'Debit', required: true },
  { role: 'deposit', field: 'creditColumn', label: 'Credit', required: true },
  { role: 'balance', field: 'balanceColumn', label: 'Balance' },
  { role: 'reference', field: 'referenceColumn', label: 'Reference' },
  {
    role: 'cheque number',
    field: 'chequeNumberColumn',
    label: 'Cheque Number'
  },
  { role: 'value date', field: 'valueDateColumn', label: 'Value Date' },
  {
    role: 'second description',
    field: 'secondaryDescriptionColumn',
    label: 'Secondary Description'
  }
];

/** Statement files the importer reads - same set Bank Reconciliation takes. */
export const FORMAT_FILE_TYPES = {
  'application/vnd.ms-excel': ['.xls', '.csv'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': [
    '.xlsx'
  ],
  'text/csv': ['.csv'],
  'text/plain': ['.csv']
};

export const FORMAT_FILE_TYPE_LABEL = 'Excel / CSV';

/**
 * Delimiters offered for CSV files. A dropdown rather than a text box: a tab
 * cannot be typed into an input (Tab moves focus), and a typed space is
 * invisible. Cleared = not set, the backend's default.
 */
export const CSV_DELIMITER_OPTIONS = [
  { id: ',', name: 'Comma ( , )' },
  { id: ';', name: 'Semicolon ( ; )' },
  { id: '|', name: 'Pipe ( | )' },
  { id: '\t', name: 'Tab' }
];

/**
 * Digits only, at most `maxDigits` - for the row, sheet and column-count
 * fields. Passed as CommonInputFields' `onChangeCustom` on a TEXT input,
 * which CustomInput runs before RHF reads the value, so what is stored is
 * already clean - the same approach as Voucher365's handleAmountInput, minus
 * the decimals. Not `type="number"`: that accepts "-" (a negative row) and
 * "e", and the mouse wheel changes it.
 */
export const wholeNumberInput = (maxDigits) => (e) => {
  e.target.value = e.target.value
    .replace(/\D/g, '')
    .replace(/^0+(?=\d)/, '')
    .slice(0, maxDigits);
};

/** The required columns' form fields - Save needs every one mapped. */
export const REQUIRED_COLUMN_FIELDS = COLUMN_ROLES.filter(
  (role) => role.required
).map((role) => role.field);

/**
 * Everything about HOW a file is read - what Preview detects and the file
 * grid adjusts. Starts unset (2026-10-27, user: Preview has no required
 * field): an unset key is left off the Preview query, so the backend detects
 * it from the file instead of being told row 1 is the header. Save still
 * sends every DTO key - toFormatPayload fills the defaults (sheet 0, oldest
 * first).
 */
export const READING_DEFAULT_VALUES = {
  sheetIndex: '',
  headerRowNumber: '',
  dataStartRowNumber: '',
  // null, not false: false is a real answer and would go out to Preview.
  isNewestFirst: null,
  dateColumn: '',
  descriptionColumn: '',
  debitColumn: '',
  creditColumn: '',
  balanceColumn: '',
  referenceColumn: '',
  chequeNumberColumn: '',
  valueDateColumn: '',
  secondaryDescriptionColumn: '',
  dateFormats: '',
  csvDelimiter: null,
  csvHeadColumnCount: '',
  csvTailColumnCount: ''
};

export const FORMAT_DEFAULT_VALUES = {
  bankCode: '',
  bankName: '',
  ...READING_DEFAULT_VALUES,
  referencePattern: '',
  isActive: true,
  file: []
};

/** Every key the Preview endpoint takes, in Swagger's order. */
const PREVIEW_PARAM_KEYS = [
  'sheetIndex',
  'headerRowNumber',
  'dataStartRowNumber',
  'isNewestFirst',
  'bankCode',
  'bankName',
  'dateColumn',
  'descriptionColumn',
  'debitColumn',
  'creditColumn',
  'balanceColumn',
  'referenceColumn',
  'chequeNumberColumn',
  'valueDateColumn',
  'secondaryDescriptionColumn',
  'referencePattern',
  'dateFormats',
  'csvDelimiter',
  'csvHeadColumnCount',
  'csvTailColumnCount'
];

const isEmpty = (value) =>
  value === null || value === undefined || value === '';

/**
 * A number field as the DTO's int, or null. Not left to yup: an edit that
 * keeps the saved settings saves without a preview, so these values can
 * reach the payload raw - where an emptied input is '' and would go out as
 * "" for an int.
 */
const numberOrNull = (value) => {
  if (isEmpty(value) || (typeof value === 'string' && !value.trim()))
    return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

/** An optional text field: trimmed, and null when nothing is left. */
const textOrNull = (value) => {
  if (typeof value !== 'string') return isEmpty(value) ? null : value;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
};

/** '' (an emptied number input) reaches yup as NaN without this. */
const emptyToNull = (value, original) =>
  isEmpty(original) || (typeof original === 'string' && !original.trim())
    ? null
    : value;

const wholeNumber = (label) =>
  yup
    .number()
    .transform(emptyToNull)
    .nullable()
    .typeError(`${label} must be a number`)
    .integer(`${label} must be a whole number`);

/**
 * What Preview checks before it runs: the bank and the file, nothing else
 * (user, 2026-10-27) - the backend detects the rest, and the mapped columns
 * are Save's to insist on (BankStatementFormatForm's save rule). The bank is
 * not the endpoint's to require; it is required here so a format is always
 * previewed for the bank it will be saved under. Limits are Swagger's
 * (sheetIndex 0-50, row numbers 1-5001, referencePattern up to 300) - they
 * hold whenever a value is set.
 */
export const formatSchema = yup.object().shape({
  bankCode: yup.string().trim().required('Select the bank to preview'),
  sheetIndex: wholeNumber('Sheet index')
    .min(0, 'Sheet index cannot be below 0')
    .max(50, 'Sheet index cannot be above 50'),
  headerRowNumber: wholeNumber('Header row')
    .min(1, 'Header row starts at 1')
    .max(5001, 'Header row cannot be above 5001'),
  dataStartRowNumber: wholeNumber('Data start row')
    .min(1, 'Data start row starts at 1')
    .max(5001, 'Data start row cannot be above 5001'),
  referencePattern: yup
    .string()
    .nullable()
    .max(300, 'Reference pattern cannot be longer than 300 characters'),
  csvHeadColumnCount: wholeNumber('Head column count').min(
    0,
    'Head column count cannot be below 0'
  ),
  csvTailColumnCount: wholeNumber('Tail column count').min(
    0,
    'Tail column count cannot be below 0'
  ),
  // MultiVoucherAttachment stores an ARRAY - "picked a file" is a length
  // check. Preview cannot run without one.
  file: yup
    .array()
    .min(1, 'A sample statement file is required to preview')
    .required('A sample statement file is required to preview')
});

/**
 * The format as Save takes it - exactly the DTO's keys. `csvDelimiter` is
 * not trimmed: a space or tab IS the value. `id` null creates; set, updates.
 */
export const toFormatPayload = (values, id = null) => ({
  id: id ?? null,
  bankName: textOrNull(values?.bankName) ?? '',
  bankCode: textOrNull(values?.bankCode) ?? '',
  sheetIndex: numberOrNull(values?.sheetIndex) ?? 0,
  headerRowNumber: numberOrNull(values?.headerRowNumber),
  dataStartRowNumber: numberOrNull(values?.dataStartRowNumber),
  isNewestFirst: Boolean(values?.isNewestFirst),
  csvDelimiter: isEmpty(values?.csvDelimiter) ? null : values.csvDelimiter,
  csvHeadColumnCount: numberOrNull(values?.csvHeadColumnCount),
  csvTailColumnCount: numberOrNull(values?.csvTailColumnCount),
  dateColumn: textOrNull(values?.dateColumn) ?? '',
  valueDateColumn: textOrNull(values?.valueDateColumn),
  descriptionColumn: textOrNull(values?.descriptionColumn) ?? '',
  secondaryDescriptionColumn: textOrNull(values?.secondaryDescriptionColumn),
  debitColumn: textOrNull(values?.debitColumn) ?? '',
  creditColumn: textOrNull(values?.creditColumn) ?? '',
  balanceColumn: textOrNull(values?.balanceColumn),
  chequeNumberColumn: textOrNull(values?.chequeNumberColumn),
  referenceColumn: textOrNull(values?.referenceColumn),
  referencePattern: textOrNull(values?.referencePattern),
  dateFormats: textOrNull(values?.dateFormats),
  isActive: Boolean(values?.isActive)
});

/**
 * Preview's query string: the same values as Save, minus `id` / `isActive`,
 * with unset keys left off - '' would not bind as an int, and an absent key
 * is one the backend detects. `0` and `false` are real values and are kept.
 * Sheet and row order are read RAW: the payload fills them in (sheet 0,
 * oldest first), and sending those fillers would stop the detection.
 */
export const toPreviewParams = (values) => {
  const payload = {
    ...toFormatPayload(values),
    sheetIndex: numberOrNull(values?.sheetIndex),
    isNewestFirst:
      typeof values?.isNewestFirst === 'boolean' ? values.isNewestFirst : null
  };
  return Object.fromEntries(
    PREVIEW_PARAM_KEYS.filter((key) => !isEmpty(payload[key])).map((key) => [
      key,
      payload[key]
    ])
  );
};

/** A saved format (`BankStatementFormat/Get/{id}`) as form values. */
export const toFormValues = (format) => {
  const values = { ...FORMAT_DEFAULT_VALUES };
  Object.keys(FORMAT_DEFAULT_VALUES).forEach((key) => {
    if (key === 'file') return;
    if (!isEmpty(format?.[key])) values[key] = format[key];
  });
  values.isNewestFirst = Boolean(format?.isNewestFirst);
  values.isActive = format?.isActive !== false;
  return values;
};

/**
 * The settings that shape how a file is read, as one comparable string -
 * plus, with `withFile`, which file. `isActive` is left out: it does not
 * change how a file is read.
 *
 * Read from the RAW form values, where a number input holds '1' once typed
 * but 1 from the defaults or a loaded format - so numbers compare as text.
 */
const signatureOf = (values, { withFile, withDateFormats }) => {
  const settings = toFormatPayload(values);
  delete settings.isActive;
  if (!withDateFormats) delete settings.dateFormats;
  const file = withFile ? values?.file?.[0]?.file : null;
  return JSON.stringify(
    {
      ...settings,
      file: file ? [file.name, file.size, file.lastModified] : null
    },
    (key, value) => (typeof value === 'number' ? String(value) : value)
  );
};

/**
 * What a preview was run ON - settings and file. Save is offered only while
 * the form still matches the last successful preview, so a changed format is
 * never saved untested.
 *
 * `dateFormats` is left out: it can only be one the preview itself chose or
 * offered (`dateFormat.suggestions`) - there is no free-text input for it -
 * so picking one needs no second preview.
 */
export const previewSignature = (values) =>
  signatureOf(values, { withFile: true, withDateFormats: false });

/**
 * The settings alone - an edit that leaves them as saved (only Active
 * changed, say) has nothing new to test, so it can save without a preview.
 */
export const settingsSignature = (values) =>
  signatureOf(values, { withFile: false, withDateFormats: true });
