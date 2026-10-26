// --- local ---
import { suggestDateFormats } from './dateFormats';
import { COLUMN_ROLES } from './formatSettings';

/**
 * Reading a `BankStatementFormat/Preview` answer for the screen.
 *
 * Shape (user's sample, 2026-10-26 - Swagger documents none):
 *   data: {
 *     canRead, detectedFileKind (BankReconciliationEnum/FileKinds),
 *     sheetNames: string[],
 *     headerRow: string[],                       // the configured header row
 *     topRows: [{ rowNumber, cells: string[] }], // the file's first rows, raw
 *     columns: [{ role, configured, required, status, columnIndex,
 *                 matchedHeader }],
 *     totalRowsRead, totalRowsSkipped, totalLinesImported,
 *     statementDateFrom/To, openingBalance, closingBalance, totalDebit,
 *     totalCredit, balanceReconciles, sampleLines: [], failures, warnings
 *   }
 *
 * `columns[].status` has no published enum. Observed: 1 = configured and
 * found, 2 = not configured but a likely header spotted (`matchedHeader`),
 * 0 = neither. So the state below is read from `configured` /
 * `matchedHeader` / `status === 1`, not from the bare number.
 */

const sameText = (a, b) =>
  typeof a === 'string' &&
  typeof b === 'string' &&
  a.trim().toLowerCase() === b.trim().toLowerCase();

const hasText = (value) => typeof value === 'string' && value.trim() !== '';

/** 0 -> "A", 25 -> "Z", 26 -> "AA" - the column letters a spreadsheet shows. */
export const columnLetter = (index) => {
  let n = index + 1;
  let letters = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    letters = String.fromCharCode(65 + rem) + letters;
    n = Math.floor((n - 1) / 26);
  }
  return letters;
};

/** `columns[].role` -> its form field and label; unknown roles still show. */
const roleDefinition = (role) =>
  COLUMN_ROLES.find((item) => sameText(item.role, role)) ?? null;

/**
 * A column's first non-empty value at or after the data start row - shown
 * beside the mapping so the user can see what was read ("21-SEP-2026"),
 * which is how a wrong date format gives itself away.
 */
const sampleValue = (topRows, columnIndex, dataStartRowNumber) => {
  if (columnIndex === null || columnIndex === undefined) return null;
  const start = Number(dataStartRowNumber) || 1;
  const row = (topRows ?? [])
    .filter((item) => item?.rowNumber >= start)
    .slice(0, 10)
    .find((item) => hasText(item?.cells?.[columnIndex]));
  return row ? row.cells[columnIndex].trim() : null;
};

/**
 * One entry per column the backend reported on, with a `state`:
 *   matched   - configured and found (status 1)
 *   missing   - configured, not found; `suggestion` is a header it offers
 *   suggested - not configured, but `suggestion` looks like it
 *   unset     - not configured, nothing found
 */
export const toColumnMappings = (data, dataStartRowNumber) =>
  (data?.columns ?? []).map((column) => {
    const definition = roleDefinition(column?.role);
    const configured = hasText(column?.configured) ? column.configured : null;
    const found = hasText(column?.matchedHeader) ? column.matchedHeader : null;
    const located =
      column?.columnIndex !== null && column?.columnIndex !== undefined;

    let state = 'unset';
    if (configured) {
      state =
        column?.status === 1 || (located && sameText(found, configured))
          ? 'matched'
          : 'missing';
    } else if (found) {
      state = 'suggested';
    }

    return {
      key: column?.role ?? definition?.field,
      label: definition?.label ?? column?.role ?? 'Column',
      field: definition?.field ?? null,
      required: Boolean(column?.required ?? definition?.required),
      configured,
      state,
      // Offered only when it would change something.
      suggestion: found && !sameText(found, configured) ? found : null,
      letter: located ? columnLetter(column.columnIndex) : null,
      sample:
        state === 'matched' || state === 'suggested'
          ? sampleValue(data?.topRows, column?.columnIndex, dataStartRowNumber)
          : null
    };
  });

/** The file's first rows as a grid, every row padded to the same width. */
export const toGrid = (data) => {
  const rows = (data?.topRows ?? []).filter((row) => Array.isArray(row?.cells));
  const width = rows.reduce((max, row) => Math.max(max, row.cells.length), 0);
  return {
    rows: rows.map((row) => ({
      rowNumber: row.rowNumber,
      cells: Array.from({ length: width }, (_, i) => row.cells[i] ?? '')
    })),
    letters: Array.from({ length: width }, (_, i) => columnLetter(i))
  };
};

/**
 * Which roles the CURRENT form maps to each header cell - live, so a header
 * clicked in the grid is tagged at once, before the next preview. A plain
 * case-insensitive comparison: the preview is still what decides.
 */
export const liveColumnTags = (headerCells, values) =>
  (headerCells ?? []).map((cell) =>
    hasText(cell)
      ? COLUMN_ROLES.filter((role) => sameText(values?.[role.field], cell))
      : []
  );

/**
 * The figures worth showing. Money and the period only once a line was read
 * - before that they are all null / zero and say nothing.
 */
export const toPreviewStats = (data) => {
  const lines = Number(data?.totalLinesImported) || 0;
  const stats = [
    { key: 'read', label: 'Rows examined', value: data?.totalRowsRead },
    {
      key: 'lines',
      label: 'Transactions read',
      value: data?.totalLinesImported,
      tone: lines > 0 ? 'success' : 'danger'
    },
    {
      key: 'skipped',
      label: 'Rows skipped',
      value: data?.totalRowsSkipped,
      tone: Number(data?.totalRowsSkipped) > 0 ? 'warning' : undefined
    }
  ].filter((stat) => stat.value !== null && stat.value !== undefined);

  if (lines === 0) return { stats, money: [] };

  const money = [
    {
      key: 'from',
      label: 'From',
      value: data?.statementDateFrom,
      isDate: true
    },
    { key: 'to', label: 'To', value: data?.statementDateTo, isDate: true },
    { key: 'opening', label: 'Opening Balance', value: data?.openingBalance },
    { key: 'closing', label: 'Closing Balance', value: data?.closingBalance },
    { key: 'debit', label: 'Total Debit', value: data?.totalDebit },
    { key: 'credit', label: 'Total Credit', value: data?.totalCredit }
  ].filter((item) => item.value !== null && item.value !== undefined);

  return { stats, money };
};

/**
 * Nothing was read although the date column was found - the commonest cause
 * is a date format that does not fit the file. Offered as something to
 * check, with the file's own value beside the configured format; never as a
 * verdict.
 */
export const dateFormatHint = (
  data,
  mappings,
  dateFormats,
  dataStartRowNumber
) => {
  if ((Number(data?.totalLinesImported) || 0) > 0) return null;
  const date = mappings.find((item) => item.field === 'dateColumn');
  if (date?.state !== 'matched' || !date.sample) return null;
  return {
    sample: date.sample,
    dateFormats: hasText(dateFormats) ? dateFormats : null,
    // Formats that read the file's dates - offered as one-click fixes.
    suggestions: suggestDateFormats(
      dateColumnSamples(data, dataStartRowNumber)
    ).filter((format) => format !== dateFormats?.trim())
  };
};

/**
 * The date column's values from the file's first data rows (the column the
 * backend matched), for working out which format reads them. Several rows,
 * not one: a single "21 Sep 2026" cannot tell `dd` from `d`.
 */
export const dateColumnSamples = (data, dataStartRowNumber, limit = 15) => {
  const date = (data?.columns ?? []).find((column) =>
    sameText(column?.role, 'date')
  );
  const index = date?.columnIndex;
  if (index === null || index === undefined) return [];
  const start = Number(dataStartRowNumber) || 1;
  return (data?.topRows ?? [])
    .filter((row) => row?.rowNumber >= start)
    .map((row) => row?.cells?.[index])
    .filter(hasText)
    .map((value) => value.trim())
    .slice(0, limit);
};

/** `failures` and an explicit "cannot read" decide; anything else passes. */
export const isPreviewPassed = (data, failures) =>
  data?.canRead !== false &&
  ![data?.isValid, data?.valid, data?.success].includes(false) &&
  !(failures?.length > 0);
