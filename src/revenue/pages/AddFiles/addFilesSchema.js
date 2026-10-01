// --- third-party packages ---
import * as yup from 'yup';

// --- @revenue module ---
import { EXCEL_EXTENSIONS } from '@revenue/Utils/excelFileTypes';

/**
 * `0` is a REAL type id (CAPPING), so "has a type" must compare against
 * empty/null/undefined explicitly. yup's `required()` on a mixed field would
 * pass the form's initial `''`, and a truthiness check would reject 0.
 */
export const hasType = (value) =>
  value !== '' && value !== null && value !== undefined;

const rowSchema = yup.object({
  excelType: yup
    .mixed()
    .test('type-required', 'Type is required', (value) => hasType(value)),

  // MultiVoucherAttachment stores an ARRAY of wrapped files:
  // `[{ isExisting, file, name, size, ext, isIgnore }]`.
  file: yup
    .array()
    .test(
      'file-required',
      'Excel file is required',
      (value) => (value ?? []).length > 0
    )
    .test('excel-only', 'Only .xlsx or .xls files are allowed', (value) =>
      (value ?? []).every((attachment) =>
        EXCEL_EXTENSIONS.includes(String(attachment?.ext ?? '').toLowerCase())
      )
    )
});

/**
 * Each type can be used once. The UI already greys a taken type out, so this is
 * the safety net rather than the main guard.
 *
 * Raised on the DUPLICATE ROW'S OWN `excelType` field, never on the `rows`
 * array: an error on the array is something react-hook-form can never clear
 * when the field changes, and it replaces every row error beneath it - see
 * .claude/memory/voucher-validation-error-paths.md. `function`, not an arrow:
 * the body needs yup's `this`.
 */
const uniqueTypesTest = {
  name: 'unique-types',
  test: function (rows) {
    const seen = new Set();
    const duplicates = [];

    (rows ?? []).forEach((row, index) => {
      if (!hasType(row?.excelType)) return;
      if (seen.has(row.excelType)) duplicates.push(index);
      seen.add(row.excelType);
    });

    if (!duplicates.length) return true;

    return new yup.ValidationError(
      duplicates.map((index) =>
        this.createError({
          path: `${this.path}[${index}].excelType`,
          message: 'This type is already selected'
        })
      )
    );
  }
};

const addFilesSchema = yup.object({
  rows: yup.array().of(rowSchema).test(uniqueTypesTest)
});

export default addFilesSchema;
