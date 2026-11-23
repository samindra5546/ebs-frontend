// --- third-party packages ---
import * as yup from 'yup';

// --- @reconciliation module ---
import { columnLetter } from '@reconciliation/pages/BankStatementFormat/formatPreview';

export const EXCEL_FILE_TYPES = {
  'application/vnd.ms-excel': ['.xls'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx']
};

export const EXCEL_FILE_TYPE_LABEL = 'Excel (.xlsx, .xls)';

export const DROPZONE_STYLE = { minHeight: '5rem', maxHeight: '7rem' };

export const hasValue = (value) =>
  value !== null && value !== undefined && String(value).trim() !== '';

export const textOrNull = (value) =>
  hasValue(value) ? String(value).trim() : null;

export const numberOrNull = (value) => {
  if (!hasValue(value)) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

export const camelKey = (field) =>
  field ? `${field.charAt(0).toLowerCase()}${field.slice(1)}` : field;

export const toGrid = (data) => {
  const rows = (Array.isArray(data?.topRows) ? data.topRows : [])
    .filter((row) => row && Array.isArray(row.cells))
    .map((row) => ({
      rowNumber: Number(row.rowNumber),
      cells: row.cells.map((cell) =>
        cell === null || cell === undefined ? '' : String(cell)
      )
    }));
  const width = rows.reduce((max, row) => Math.max(max, row.cells.length), 0);
  return {
    letters: Array.from({ length: width }, (_, index) => columnLetter(index)),
    rows: rows.map((row) => ({
      ...row,
      cells: [...row.cells, ...Array(width - row.cells.length).fill('')]
    }))
  };
};

export const headerNames = (value) =>
  String(value ?? '')
    .split(';')
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);

export const isPreviewPassed = (data, failures) =>
  Boolean(data) && data?.canRead !== false && !failures?.length;

export const fileKeyOf = (files) => {
  const file = files?.[0]?.file;
  return file ? `${file.name}|${file.size}|${file.lastModified}` : null;
};

export const appendFormValues = (body, values) => {
  Object.entries(values).forEach(([key, value]) => {
    if (hasValue(value)) body.append(key, value);
  });
  return body;
};

const MAX_ROW_NUMBER = 5001;

const rowNumberSchema = (label) =>
  yup
    .string()
    .nullable()
    .test(
      'range',
      `${label} must be between 1 and ${MAX_ROW_NUMBER}`,
      (value) =>
        !value || (Number(value) >= 1 && Number(value) <= MAX_ROW_NUMBER)
    );

export const rowSettingsSchema = {
  headerRowNumber: rowNumberSchema('Header row'),
  dataStartRowNumber: rowNumberSchema('First data row').test(
    'after-header',
    'The first data row must be below the header row',
    function check(value) {
      const header = Number(this.parent.headerRowNumber);
      return !value || !header || Number(value) > header;
    }
  )
};
