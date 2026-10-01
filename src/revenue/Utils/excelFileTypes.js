/**
 * What the revenue import accepts: Excel workbooks only.
 *
 * One list feeds both layers that enforce it - the dropzone's `accept` (so the
 * file dialog and drag-and-drop refuse anything else) and the yup extension
 * check (the real guard: `accept` can be bypassed and says nothing when it
 * rejects) - so the two cannot drift apart.
 */
export const EXCEL_FILE_TYPES = {
  'application/vnd.ms-excel': ['.xls'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx']
};

// Lower-case, without the dot - matches the `ext` MultiVoucherAttachment
// stamps on each picked file.
export const EXCEL_EXTENSIONS = ['xlsx', 'xls'];

export const EXCEL_FILE_TYPE_LABEL = 'Excel (.xlsx / .xls)';
