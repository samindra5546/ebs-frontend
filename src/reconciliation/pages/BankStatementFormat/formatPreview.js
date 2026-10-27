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
 *     headerRow: string[],                       // the header row it used
 *     topRows: [{ rowNumber, cells: string[] }], // the file's first rows, raw
 *     columns: [{ role, configured, required, status, columnIndex,
 *                 matchedHeader }],
 *     totalRowsRead, totalRowsSkipped, totalLinesImported,
 *     statementDateFrom/To, openingBalance, closingBalance, totalDebit,
 *     totalCredit, balanceReconciles, sampleLines: [], failures, warnings
 *   }
 * Added 2026-10-27 (user): `dateFormat` - { sampleValues, sampled,
 * configuredMatches, ambiguous, suggestions: [{ format, reads, readsAs }] } -
 * and the CSV settings it read with: csvDelimiter, csvHeadColumnCount,
 * csvTailColumnCount, csvRepair. ASSUMED to sit on `data` beside `dateFormat`
 * (the user's message did not say where); `CSV_SETTING_KEYS` is the one
 * place to change if they arrive elsewhere.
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
 * One entry per column the backend reported on, judged against the LIVE form
 * (`values`) - detected headers are adopted into the form after a preview,
 * and the grid changes it - with a `state`:
 *   matched   - the form's header is the one the preview located
 *   missing   - the preview looked for the form's header and did not find it;
 *               `suggestion` is a header it offers instead
 *   pending   - changed since the preview; the next one checks it
 *   suggested - not mapped, but `suggestion` looks like it
 *   unset     - not mapped, nothing found
 */
export const toColumnMappings = (data, values) =>
  (data?.columns ?? []).map((column) => {
    const definition = roleDefinition(column?.role);
    const field = definition?.field ?? null;
    const current = field && hasText(values?.[field]) ? values[field] : null;
    const configured = hasText(column?.configured) ? column.configured : null;
    const found = hasText(column?.matchedHeader) ? column.matchedHeader : null;
    const located =
      column?.columnIndex !== null && column?.columnIndex !== undefined;

    let state;
    if (!current) state = found ? 'suggested' : 'unset';
    else if (!sameText(current, configured) && !sameText(current, found))
      state = 'pending';
    else if (located && (column?.status === 1 || sameText(found, current)))
      state = 'matched';
    else state = 'missing';

    return {
      key: column?.role ?? field,
      label: definition?.label ?? column?.role ?? 'Column',
      field,
      required: Boolean(column?.required ?? definition?.required),
      current,
      state,
      // Offered only when it would change something.
      suggestion:
        found && state !== 'matched' && !sameText(found, current)
          ? found
          : null,
      letter: located ? columnLetter(column.columnIndex) : null,
      sample:
        state === 'matched'
          ? sampleValue(
              data?.topRows,
              column?.columnIndex,
              values?.dataStartRowNumber
            )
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
 *
 * Unused since 2026-10-27: Preview now answers this itself (`dateFormat`,
 * see toDateFormatState) and the Date Formats input is no longer on screen.
 * Kept with the commented-out hint in FormatPreviewStatus.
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

const isWholeNumber = (value) => Number.isInteger(value) && value > 0;

/** Set at all - for the raw form values, where 0 and 3 are numbers. */
const isSet = (value) =>
  value !== null && value !== undefined && String(value).trim() !== '';

const normaliseCells = (cells) => {
  const list = (cells ?? []).map((cell) =>
    typeof cell === 'string' ? cell.trim().toLowerCase() : ''
  );
  while (list.length && !list[list.length - 1]) list.pop();
  return list;
};

/**
 * The row the backend used as the header: its own `headerRowNumber` when it
 * sends one, else the first of `topRows` whose cells are `headerRow`.
 */
export const detectedHeaderRowNumber = (data) => {
  if (isWholeNumber(data?.headerRowNumber)) return data.headerRowNumber;
  const header = normaliseCells(data?.headerRow);
  if (!header.some(Boolean)) return null;
  const key = header.join('\u0000');
  const row = (data?.topRows ?? []).find(
    (item) => normaliseCells(item?.cells).join('\u0000') === key
  );
  return row?.rowNumber ?? null;
};

/**
 * The CSV settings the backend read the file with - read-only on screen.
 * The first three are Save DTO keys and are taken into the form; `csvRepair`
 * is shown only (not a DTO key - the payload is unchanged).
 */
export const CSV_SETTING_KEYS = [
  'csvDelimiter',
  'csvHeadColumnCount',
  'csvTailColumnCount',
  'csvRepair'
];
const CSV_FORM_KEYS = CSV_SETTING_KEYS.filter((key) => key !== 'csvRepair');

/**
 * The `dateFormat` answer, against the form's current `dateFormats`:
 *   ambiguous - the dates read more than one way; the user picks one
 *   chosen    - the suggestion the form holds, if it is one
 *   needsPick - ambiguous and nothing picked: Save waits for it
 */
export const toDateFormatState = (dateFormat, current) => {
  if (!dateFormat || typeof dateFormat !== 'object') return null;
  const suggestions = (
    Array.isArray(dateFormat.suggestions) ? dateFormat.suggestions : []
  ).filter((item) => hasText(item?.format));
  const value = hasText(current) ? current.trim() : null;
  const chosen = suggestions.find((item) => item.format === value) ?? null;
  const ambiguous = dateFormat.ambiguous === true;
  return {
    ambiguous,
    suggestions,
    current: value,
    chosen,
    needsPick: ambiguous && !chosen,
    sampleValues: (Array.isArray(dateFormat.sampleValues)
      ? dateFormat.sampleValues
      : []
    ).filter(hasText),
    sampled: Number.isFinite(dateFormat.sampled) ? dateFormat.sampled : null
  };
};

/**
 * The date format to hold after a preview, or `undefined` to leave it:
 *  - ambiguous: keep the one sent if it is among the suggestions, else clear
 *    it - the user picks (user, 2026-10-27);
 *  - otherwise: keep the one sent while it reads every sampled date, else
 *    take the backend's suggestion - passed in the payload automatically.
 */
const adoptedDateFormat = (dateFormat, sent) => {
  const state = toDateFormatState(dateFormat, sent);
  if (!state) return undefined;
  if (state.ambiguous) return state.chosen || !state.current ? undefined : '';
  const readsAll =
    state.current &&
    state.sampled > 0 &&
    Number(dateFormat.configuredMatches) >= state.sampled;
  if (readsAll || !state.suggestions.length) return undefined;
  const best = state.suggestions[0].format;
  return best === state.current ? undefined : best;
};

/**
 * What a preview found that the form should now hold - `{ field: value }`,
 * only for what changes. The form is no longer typed into (2026-10-27): the
 * backend detects, the file grid adjusts, and this is how a detection
 * reaches the Save payload. The answer itself was read WITHOUT these (Preview
 * reads with what is sent), so the page previews again once they are in -
 * BankStatementFormatForm's handlePreview.
 *  - columns: a detected header for a column the request left unmapped -
 *    unless the user unmapped it in the grid (`dismissed`), or it would come
 *    straight back on every preview;
 *  - header / data rows and sheet: when the request left them unset;
 *  - row order and the CSV settings: whatever the answer reports - they are
 *    what it actually read with;
 *  - the date format: adoptedDateFormat.
 * `sent` is the RAW form values the request was built from.
 */
export const toAdoptedSettings = (data, sent, dismissed = new Set()) => {
  if (!data) return {};
  const adopted = {};

  (data.columns ?? []).forEach((column) => {
    const field = roleDefinition(column?.role)?.field;
    if (!field || isSet(sent?.[field]) || dismissed.has(field)) return;
    if (hasText(column?.matchedHeader))
      adopted[field] = column.matchedHeader.trim();
  });

  if (!isSet(sent?.headerRowNumber)) {
    const header = detectedHeaderRowNumber(data);
    if (header) {
      adopted.headerRowNumber = header;
      if (!isSet(sent?.dataStartRowNumber))
        adopted.dataStartRowNumber = isWholeNumber(data.dataStartRowNumber)
          ? data.dataStartRowNumber
          : header + 1;
    }
  }
  if (!isSet(sent?.sheetIndex) && Number.isInteger(data.sheetIndex))
    adopted.sheetIndex = data.sheetIndex;

  if (
    typeof data.isNewestFirst === 'boolean' &&
    data.isNewestFirst !== sent?.isNewestFirst
  )
    adopted.isNewestFirst = data.isNewestFirst;

  // Compared as text: the form may hold '3' where the answer says 3 - not a
  // change, and it must not count as one (it would cost a second preview).
  const asText = (value) => (isSet(value) ? String(value) : '');
  CSV_FORM_KEYS.forEach((key) => {
    if (data[key] === undefined) return;
    if (asText(data[key]) !== asText(sent?.[key]))
      adopted[key] = isSet(data[key]) ? data[key] : null;
  });

  const dateFormats = adoptedDateFormat(data.dateFormat, sent?.dateFormats);
  if (dateFormats !== undefined) adopted.dateFormats = dateFormats;

  return adopted;
};
