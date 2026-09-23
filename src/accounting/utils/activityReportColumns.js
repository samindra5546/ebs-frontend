/**
 * Column helpers shared by the activity reports (Supplier / Customer /
 * Employee Wise Balance).
 *
 * Those three build one column per recon GL at runtime, so the column set is
 * only known once the response lands. These helpers let each report decide
 * which of those columns start unchecked, and keep its PDF/Excel exports in
 * step with whatever the user has checked in the table's settings panel.
 */

/**
 * The dynamic columns with nothing to show: grand total is zero, absent, or
 * not a number.
 *
 * Zero, not "not greater than zero" - a negative grand total is a real Cr.
 * balance the user still wants to see, so only an actually-empty column is
 * hidden. Each dynamic column carries its own grand total in `value` (taken
 * from the response's `grandTotalBalance`), which is the same figure the
 * footer's Grand Total row prints. Note `value` arrives as a STRING
 * ("0.00000"), hence parseFloat rather than a bare falsy check.
 *
 * The Total Dr / Total Cr roll-ups are exempt: they are structural summary
 * columns rather than one recon GL's activity, so they stay on screen even at
 * zero. They are the dynamic columns with no `glID` - the API's roll-up rows
 * carry no `reconGlId`.
 */
export const getZeroTotalColumnKeys = (columns = []) =>
  (columns ?? [])
    .filter((column) => {
      if (!column?.glID) return false;

      const total = parseFloat(column?.value);
      return !Number.isFinite(total) || total === 0;
    })
    .map((column) => column?.accessorKey)
    .filter(Boolean);

/**
 * Keep only the columns still checked in the table's settings panel.
 *
 * `visibleKeys` of `null` means the table has not reported its visibility yet
 * (first render, before DataTable's callback fires) - keep everything, so an
 * export triggered in that window is complete rather than empty.
 */
export const filterByVisibleKeys = (
  columns = [],
  visibleKeys = null,
  keyOf = (column) => column?.accessorKey
) => {
  if (!visibleKeys) return columns ?? [];

  const allowed = new Set(visibleKeys);
  return (columns ?? []).filter((column) => allowed.has(keyOf(column)));
};

/**
 * Where the Excel "Grand Total:" label goes.
 *
 * It cannot be pinned to one column: that column may itself be unchecked, and
 * the label would then be written under a key no spreadsheet column matches -
 * silently dropping it. Falls back through the report's label columns, and
 * returns null when the user has hidden all of them.
 */
export const resolveFooterLabelKey = (candidateKeys = [], exportColumns = []) =>
  candidateKeys.find((key) =>
    (exportColumns ?? []).some((column) => column?.accessorKey === key)
  ) ?? null;

/* ------------------------------------------------------------------ *
 *  "Details" (Debit / Credit) view of the activity reports
 * ------------------------------------------------------------------ *
 *
 * The same three reports can be run against a second endpoint
 * (`...WiseBalanceDrCr`) whose response is identical except that every balance
 * arrives as a `debitAmount` / `creditAmount` PAIR instead of one signed
 * `balance`. On screen each recon GL then becomes a two-column group:
 *
 *      |      Office Operation (10051200001)     |
 *      |      Debit      |        Credit         |
 *
 * Which endpoint runs is chosen from the filter's Report Type radio, so the
 * selection never reaches the request payload - see each report's `reportType`
 * state.
 *
 * Everything below is shared by all three reports AND by all three outputs
 * (table, PDF, Excel), so a column can never mean one thing on screen and
 * another in a download.
 */

/** Report Type radio values. `summary` is the default everywhere. */
export const REPORT_TYPES = {
  SUMMARY: 'summary',
  DETAILS: 'details'
};

export const REPORT_TYPE_OPTIONS = [
  { label: 'Summary Report', value: REPORT_TYPES.SUMMARY },
  { label: 'Details Report', value: REPORT_TYPES.DETAILS }
];

export const isDetailsReport = (reportType) =>
  reportType === REPORT_TYPES.DETAILS;

/**
 * Row-key suffixes for the two halves of a recon GL group.
 *
 * Deliberately not `Dr`/`Cr`: the Excel export already appends `Type` to a key
 * to carry the Dr./Cr. side of a summary amount, and the roll-up columns are
 * themselves keyed `TotalDr`/`TotalCr` - a bare suffix would collide with both.
 */
export const DR_KEY_SUFFIX = '__dr';
export const CR_KEY_SUFFIX = '__cr';

export const drColumnKey = (baseKey) => `${baseKey}${DR_KEY_SUFFIX}`;
export const crColumnKey = (baseKey) => `${baseKey}${CR_KEY_SUFFIX}`;

const toNumber = (value) => {
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

/**
 * A balance entry's Debit/Credit pair.
 *
 * Falls back to splitting a signed `balance` by its sign when the entry carries
 * no `debitAmount`/`creditAmount` - the roll-up rows are the likely case, and a
 * response that has not been migrated yet still renders something truthful
 * rather than two empty columns.
 */
export const readDrCr = (entry) => {
  if (entry?.debitAmount !== undefined || entry?.creditAmount !== undefined) {
    return {
      debit: toNumber(entry?.debitAmount),
      credit: toNumber(entry?.creditAmount)
    };
  }

  const balance = toNumber(entry?.balance);
  return balance >= 0
    ? { debit: balance, credit: 0 }
    : { debit: 0, credit: Math.abs(balance) };
};

/**
 * A zero cell prints as "-", the same as the summary view - an empty cell in a
 * bordered grid reads as "not loaded" rather than "nothing here".
 */
export const formatDrCrAmount = (value, formatAmount) =>
  toNumber(value) === 0 ? '-' : formatAmount(Math.abs(toNumber(value)));

/**
 * A details column is keyed by the recon GL's ID, never by its name.
 *
 * The details response leaves `reconGlName` and `reconGlNo` NULL for a recon GL
 * with no activity in the period (three of the six do in a typical response), so
 * a name-derived key collapses every such GL onto a single "nullBalance" id:
 * TanStack then renders group headers the body has no cells for, and the table
 * visibly loses its last columns. `reconGlId` is present and correct in all
 * three places a column is resolved from - `grandTotalBalance` (the columns),
 * `pageWiseBalance` (the subtotal row) and each row's `reconGlWiseBalances`.
 */
export const drCrGroupKey = (entry) => `reconGl_${entry?.reconGlId}`;

/** The synthesised roll-up columns, in render order. */
export const TOTAL_DR_KEY = 'TotalDr';
export const TOTAL_CR_KEY = 'TotalCr';
export const BALANCE_KEY = 'RowBalance';

/**
 * A SIGNED figure, printed the way every other balance in these reports is:
 * absolute value plus a Dr./Cr. suffix (each report's own `displayAmount`).
 *
 * Balance is the only details-view column whose sign carries meaning - Total Dr
 * and Total Cr are one-sided already, and a recon GL's two halves say which
 * side they are in the header. So it is also the only one that must NOT go
 * through `formatDrCrAmount`, which drops the sign with `Math.abs`.
 */
export const formatSignedBalance = (value, formatAmount) => {
  const amount = toNumber(value);

  // A zero BALANCE is a result, not a blank: the account's debits and credits
  // cancel out. It prints as 0.00, with no Dr./Cr. suffix because zero has no
  // side. This is the one place that deviates from `formatDrCrAmount`'s dash -
  // a zero Debit next to a real Credit genuinely is "nothing on this side",
  // whereas a dash here reads as "not loaded" for a row that balanced.
  if (amount === 0) return formatAmount(0);

  return `${formatAmount(Math.abs(amount))} ${amount > 0 ? 'Dr.' : 'Cr.'}`;
};

/**
 * One two-column group per recon GL, normalised into the shape the column, row,
 * PDF and Excel builders all read.
 *
 * `headerOf` resolves the label from the report's own recon GL dropdown - it
 * cannot be derived from the entry, whose name may be null (see drCrGroupKey).
 */
export const buildDrCrGroups = (
  balances = [],
  { headerOf, keyOf = drCrGroupKey }
) =>
  (balances ?? []).map((entry) => {
    const { debit, credit } = readDrCr(entry);

    return {
      baseKey: keyOf(entry),
      header: headerOf(entry),
      glID: entry?.reconGlId,
      isRollup: false,
      debit,
      credit,
      // The raw response entry. Nothing reads it today - the details cells are
      // read-only - but it is what a future drill-down renderer would need,
      // and it costs one reference.
      entry
    };
  });

/**
 * The trailing "Total Dr" / "Total Cr" columns.
 *
 * The summary response carries these as two extra entries inside
 * `grandTotalBalance`; the details response does NOT - it puts the same figures
 * in three flat fields instead (`grandTotalDebit`/`grandTotalCredit` for the
 * grand total, `pageTotalDebit`/`pageTotalCredit` for the page subtotal, and
 * `totalDebit`/`totalCredit` on each account row). So they are synthesised here
 * rather than read out of the balances array, and then behave like any other
 * column downstream.
 *
 * They are single columns, not Debit/Credit pairs: "Total Dr" is already one
 * side, so splitting it again would be meaningless.
 */
export const buildDrCrTotalGroups = (apiData = {}) => [
  {
    baseKey: TOTAL_DR_KEY,
    header: 'Total Dr',
    isRollup: true,
    rowField: 'totalDebit',
    grandValue: toNumber(apiData?.grandTotalDebit),
    pageValue: toNumber(apiData?.pageTotalDebit)
  },
  {
    baseKey: TOTAL_CR_KEY,
    header: 'Total Cr',
    isRollup: true,
    rowField: 'totalCredit',
    grandValue: toNumber(apiData?.grandTotalCredit),
    pageValue: toNumber(apiData?.pageTotalCredit)
  },
  {
    baseKey: BALANCE_KEY,
    header: 'Balance',
    isRollup: true,
    // The one column whose sign is the information - see formatSignedBalance.
    signed: true,
    /**
     * Prefers the row's own `balance`, falls back to the arithmetic.
     *
     * `balance` was added to the details response alongside
     * `totalDebit`/`totalCredit`, and on every sampled row it equals their
     * difference exactly. Computing it when the key is absent means this
     * column works against a sibling endpoint that has not shipped the field
     * yet, instead of printing a dash for every row.
     */
    rowValueOf: (item) =>
      item?.balance ?? toNumber(item?.totalDebit) - toNumber(item?.totalCredit),
    // The response has no `grandTotalBalance` NUMBER - that name is taken by
    // the recon-GL array the columns are built from - and no page equivalent
    // at all, so both totals are derived the same way as the rows.
    grandValue:
      toNumber(apiData?.grandTotalDebit) - toNumber(apiData?.grandTotalCredit),
    pageValue:
      toNumber(apiData?.pageTotalDebit) - toNumber(apiData?.pageTotalCredit)
  }
];

/**
 * A group's leaf columns, as `{ key, label }` - one entry for a roll-up, two for
 * a recon GL. The single source of truth for leaf ORDER, so the table, the PDF
 * header and the Excel columns cannot drift out of step.
 */
export const drCrLeafKeys = (group) =>
  group?.isRollup
    ? [{ key: group.baseKey, label: group.header, side: null }]
    : [
        { key: drColumnKey(group.baseKey), label: 'Debit', side: 'debit' },
        { key: crColumnKey(group.baseKey), label: 'Credit', side: 'credit' }
      ];

/** Every leaf key across every group, in render order. */
export const drCrAllLeafKeys = (groups = []) =>
  (groups ?? []).flatMap((group) =>
    drCrLeafKeys(group).map((leaf) => leaf.key)
  );

/**
 * Width of one amount column in the details view.
 *
 * Sizing is derived here, and uniformly, rather than per report: a column whose
 * min-width is far below its neighbours' is the one the browser crushes when
 * the table is wider than the viewport, and `table-layout: auto` will happily
 * take it down to a single character per line. That is what happened to
 * "Total Dr"/"Total Cr" when the min came from the header's own length - eight
 * characters against a forty-character GL name.
 *
 * So: one shared floor for every amount column, and only the PREFERRED width
 * varies. A recon GL's two halves together have to carry the group header, so
 * each takes half of what that text needs; a roll-up carries its own short
 * label alone. Both are bounded, so a long GL name cannot starve what follows
 * it and a short one still fits a formatted amount plus the sort icon.
 */
const AMOUNT_COLUMN_MIN_WIDTH = 80;
const AMOUNT_COLUMN_BASE_WIDTH = 100;
const AMOUNT_COLUMN_MAX_WIDTH = 140;

export const drCrColumnWidth = (group) => {
  const headerLength = group?.header?.length ?? 0;
  const shareOfHeader = Math.round(
    (headerLength * 7) / (group?.isRollup ? 1 : 2)
  );

  return Math.min(
    Math.max(shareOfHeader, AMOUNT_COLUMN_BASE_WIDTH),
    AMOUNT_COLUMN_MAX_WIDTH
  );
};

/**
 * TanStack column defs for the details view.
 *
 * Every cell here is READ-ONLY plain text - deliberately. The summary view
 * makes an amount a link into the General Ledger report, but a drill-down for
 * the details view was never specified, so rather than guess at what a Debit
 * or Credit half should open, it is left out until it is actually asked for.
 *
 * To add it later: give the leaf (and, if wanted, the roll-up) a `cell` that
 * renders the report's own link component, exactly as each report's summary
 * branch already does. Each group carries the raw response `entry` for that
 * purpose - see buildDrCrGroups.
 */
export const buildDrCrColumns = (groups = []) =>
  (groups ?? []).map((group) => {
    const size = drCrColumnWidth(group);

    if (group.isRollup) {
      return {
        header: group.header,
        accessorKey: group.baseKey,
        value: group.grandValue,
        glID: undefined,
        size,
        minSize: AMOUNT_COLUMN_MIN_WIDTH,
        // `signed` travels on the column def because the footer builder and
        // each report's Excel decoration see columns, not groups - it is how
        // they know not to strip the sign off this one.
        meta: { align: 'right', signed: !!group.signed }
      };
    }

    const leafColumn = (leaf) => ({
      header: leaf.label,
      accessorKey: leaf.key,
      // Each leaf carries its own grand total, which is what the footer's
      // Grand Total row and the Excel export read straight back off it.
      value: leaf.side === 'debit' ? group.debit : group.credit,
      glID: group.glID,
      size,
      minSize: AMOUNT_COLUMN_MIN_WIDTH,
      meta: {
        align: 'right',
        // The settings panel lists LEAF columns, so without this every recon
        // GL would contribute an indistinguishable "Debit" and "Credit" row.
        togglerLabel: `${group.header} - ${leaf.label}`
      }
    });

    return {
      // Group defs carry no accessorKey, and DataTable identifies a column set
      // by `accessorKey ?? id` - without an explicit id the signature would
      // collapse to a run of `undefined`s and stop detecting column changes.
      id: group.baseKey,
      header: group.header,
      // DataTable puts `minSize ?? 40` on the group's own <th> too, and 40 for
      // a cell spanning two 80px columns reads as "this one may shrink".
      minSize: AMOUNT_COLUMN_MIN_WIDTH * 2,
      columns: drCrLeafKeys(group).map(leafColumn)
    };
  });

/**
 * The leaf column defs, flattened - what the PDF/Excel exports iterate.
 * Re-exported from the generic helper so the exports and DataTable's own
 * column handling can never disagree about what a leaf column is.
 */
export { flattenColumnGroups } from './tableColumns';

/**
 * Details-view columns with nothing to show.
 *
 * A recon GL is hidden only when BOTH sides are zero - hiding just the empty
 * half would leave a lopsided group whose header spans a single column. The
 * synthesised totals stay on screen at zero, same as the summary view.
 */
export const getZeroTotalDrCrColumnKeys = (groups = []) =>
  (groups ?? [])
    .filter(
      (group) =>
        !group?.isRollup &&
        toNumber(group?.debit) === 0 &&
        toNumber(group?.credit) === 0
    )
    .flatMap((group) => drCrLeafKeys(group).map((leaf) => leaf.key));

/**
 * Per-account values spread onto the leaf keys, applied by both the on-screen
 * rows (formatted text) and the Excel rows (raw numbers Excel can total).
 *
 * The roll-up totals come off the ACCOUNT object (`totalDebit`/`totalCredit`),
 * not out of `reconGlWiseBalances` - the details response has no roll-up entry
 * inside that array at all.
 */
const spreadDrCrValues = (
  item,
  { keyOf, groups, formatValue, formatSignedValue }
) => {
  const values = {};

  (item?.reconGlWiseBalances ?? []).forEach((entry) => {
    const baseKey = keyOf(entry);
    const { debit, credit } = readDrCr(entry);
    values[drColumnKey(baseKey)] = formatValue(debit);
    values[crColumnKey(baseKey)] = formatValue(credit);
  });

  (groups ?? []).forEach((group) => {
    if (!group?.isRollup) return;

    const raw = group?.rowValueOf
      ? group.rowValueOf(item)
      : item?.[group.rowField];

    values[group.baseKey] =
      group?.signed && formatSignedValue
        ? formatSignedValue(raw)
        : formatValue(raw);
  });

  return values;
};

/**
 * One flat row per account for the TABLE, with every amount pre-formatted.
 *
 * `identityOf(item)` supplies the report's own name/code fields, which differ
 * per report (supplierName/agencyCode, employeeName/employeeCode, ...).
 */
export const buildDrCrRows = (
  records = [],
  { keyOf = drCrGroupKey, identityOf, formatAmount, groups = [] }
) =>
  (records ?? []).map((item) => ({
    ...item,
    ...identityOf(item),
    ...spreadDrCrValues(item, {
      keyOf,
      groups,
      formatValue: (value) => formatDrCrAmount(value, formatAmount),
      formatSignedValue: (value) => formatSignedBalance(value, formatAmount)
    })
  }));

/**
 * The same rows for EXCEL - raw absolute numbers rather than formatted text, so
 * the spreadsheet can total a column instead of holding "1,234.00" as a string.
 */
export const buildDrCrExcelRows = (
  records = [],
  { keyOf = drCrGroupKey, identityOf, groups = [] }
) =>
  (records ?? []).map((item) => ({
    ...identityOf(item),
    ...spreadDrCrValues(item, {
      keyOf,
      groups,
      formatValue: (value) => Math.abs(toNumber(value)),
      // NOT absolute: a credit balance has to stay negative or the column
      // cannot be summed, and Excel renders the minus itself.
      formatSignedValue: (value) => toNumber(value)
    })
  }));

/**
 * This page's subtotals, keyed by leaf so they line up under the right column.
 */
export const buildDrCrPageTotals = (
  pageWiseBalance = [],
  { keyOf = drCrGroupKey, groups = [] }
) => {
  // Restricted to the keys that actually became columns. The footer builder
  // treats a key present in one list but not the other as a LABEL column and
  // widens the "Sub Total:" colSpan by one for each - so a page total for a
  // recon GL the filter excluded would push the footer wider than the table.
  const columnKeys = new Set(drCrAllLeafKeys(groups));

  const glTotals = (pageWiseBalance ?? []).flatMap((entry) => {
    const baseKey = keyOf(entry);
    const { debit, credit } = readDrCr(entry);
    return [
      { key: drColumnKey(baseKey), value: debit },
      { key: crColumnKey(baseKey), value: credit }
    ];
  });

  // The roll-up subtotals are flat fields on the response, already captured on
  // their groups - see buildDrCrTotalGroups.
  const rollupTotals = (groups ?? [])
    .filter((group) => group?.isRollup)
    .map((group) => ({ key: group.baseKey, value: group.pageValue }));

  return [...glTotals, ...rollupTotals].filter((total) =>
    columnKeys.has(total.key)
  );
};

/**
 * The two footer rows (this page's subtotal, then the grand total) for the
 * details view.
 *
 * Same construction as the summary view's, with one difference that matters:
 * an amount here is printed WITHOUT a Dr./Cr. suffix, because the column it
 * sits under already says which side it is.
 *
 * `columnsArr` carries the grand totals (each leaf column keeps its own
 * `value`); `totalsArr` carries the page totals. Keys in one list but not the
 * other are the leading label columns, which is what the "Sub Total:" /
 * "Grand Total:" cells span.
 */
export const buildDrCrFooterRows = (
  columnsArr = [],
  totalsArr = [],
  formatAmount
) => {
  const columnKeys = columnsArr?.map((item) => item?.accessorKey) ?? [];
  const totalKeys = totalsArr?.map((item) => item?.key) ?? [];

  // Read off the column defs, since the page-totals list carries only
  // `{ key, value }` - both footer rows have to agree with the cells above.
  const signedKeys = new Set(
    (columnsArr ?? [])
      .filter((item) => item?.meta?.signed)
      .map((item) => item?.accessorKey)
  );

  const amountKeys = columnKeys.filter((key) => totalKeys.includes(key));
  const labelKeys = [...new Set([...columnKeys, ...totalKeys])].filter(
    (key) => !amountKeys.includes(key)
  );

  const spanLabel = (text, bold) =>
    Array.from({ length: labelKeys.length }, (_, index) =>
      index === 0
        ? {
            text,
            alignment: 'right',
            colSpan: labelKeys.length,
            ...(bold ? { bold: true } : {})
          }
        : {}
    );

  const cells = (source, matchKey, bold) =>
    amountKeys.map((key) => {
      const found = source.find((item) => item?.[matchKey] === key);
      const format = signedKeys.has(key)
        ? formatSignedBalance
        : formatDrCrAmount;
      return {
        text: found ? format(found.value, formatAmount) : '',
        alignment: 'right',
        accessorKey: key,
        ...(bold ? { bold: true } : {})
      };
    });

  return [
    [...spanLabel('Sub Total:', false), ...cells(totalsArr, 'key', false)],
    [
      ...spanLabel('Grand Total:', true),
      ...cells(columnsArr, 'accessorKey', true)
    ]
  ];
};

/**
 * pdfmake footer rows -> DataTable `footerRows` objects.
 *
 * The label cell is identified by having NO `accessorKey` (it is a colSpan over
 * the leading label columns), NOT by being at index 0 - those coincide only
 * while label columns exist, and an index check would otherwise write the first
 * AMOUNT into the label slot and drop that amount's own column.
 *
 * A null `labelKey` drops the label rather than parking it on an amount column.
 */
export const toFooterRowObjects = (footerRows = [], labelKey) =>
  (footerRows ?? []).map((cells) => {
    const row = {};
    cells.forEach((cell) => {
      if (cell?.accessorKey) row[cell.accessorKey] = cell.text;
      else if (cell?.text && labelKey) row[labelKey] = cell.text;
    });
    return row;
  });

/**
 * The PDF's TWO header rows.
 *
 * A fixed column (or a roll-up) occupies both rows via `rowSpan: 2` - pdfmake
 * then requires a `{}` placeholder directly beneath it, or every later cell in
 * that row shifts one column left.
 *
 * Built from the columns that are actually VISIBLE, so a group whose Credit
 * half has been unchecked in the settings panel spans one column, not two.
 */
export const buildDrCrPdfHeaderRows = (
  visibleLeafColumns = [],
  groups = [],
  headerStyle = {}
) => {
  const visibleKeys = new Set(
    (visibleLeafColumns ?? []).map((column) => column?.accessorKey)
  );
  const groupByLeafKey = new Map();
  (groups ?? []).forEach((group) => {
    if (group?.isRollup) return;
    drCrLeafKeys(group).forEach((leaf) =>
      groupByLeafKey.set(leaf.key, { group, leaf })
    );
  });

  const topRow = [];
  const bottomRow = [];
  const seenGroups = new Set();

  (visibleLeafColumns ?? []).forEach((column) => {
    const key = column?.accessorKey;
    const owner = groupByLeafKey.get(key);

    // A fixed column or a roll-up: one cell, two rows tall.
    if (!owner) {
      topRow.push({ text: column?.header ?? '', rowSpan: 2, ...headerStyle });
      bottomRow.push({});
      return;
    }

    const { group, leaf } = owner;
    if (!seenGroups.has(group.baseKey)) {
      seenGroups.add(group.baseKey);
      const span = drCrLeafKeys(group).filter((item) =>
        visibleKeys.has(item.key)
      ).length;
      topRow.push({ text: group.header, colSpan: span, ...headerStyle });
      // colSpan > 1 needs its own trailing placeholders on the SAME row.
      for (let index = 1; index < span; index += 1) topRow.push({});
    }

    bottomRow.push({ text: leaf.label, ...headerStyle });
  });

  return [topRow, bottomRow];
};

/**
 * The Excel group-header row: one merged cell per recon GL, sitting above the
 * "Debit"/"Credit" labels, plus a leading blank spanning the fixed columns.
 *
 * `exportStyledXL` lays a topHeader row out left to right from a column cursor,
 * so every column has to be accounted for - including the ones with no group.
 */
export const buildDrCrExcelGroupRow = (
  visibleLeafColumns = [],
  groups = [],
  cellStyle = {}
) => {
  const visibleKeys = new Set(
    (visibleLeafColumns ?? []).map(
      (column) => column?.key ?? column?.accessorKey
    )
  );
  const groupByLeafKey = new Map();
  (groups ?? []).forEach((group) => {
    if (group?.isRollup) return;
    drCrLeafKeys(group).forEach((leaf) => groupByLeafKey.set(leaf.key, group));
  });

  const row = [];
  const seenGroups = new Set();
  let pendingBlanks = 0;

  const flushBlanks = () => {
    if (pendingBlanks > 0) {
      row.push({ title: '', colspan: pendingBlanks });
      pendingBlanks = 0;
    }
  };

  (visibleLeafColumns ?? []).forEach((column) => {
    const key = column?.key ?? column?.accessorKey;
    const group = groupByLeafKey.get(key);

    if (!group) {
      pendingBlanks += 1;
      return;
    }

    flushBlanks();
    if (seenGroups.has(group.baseKey)) return;
    seenGroups.add(group.baseKey);

    row.push({
      title: group.header,
      colspan: drCrLeafKeys(group).filter((leaf) => visibleKeys.has(leaf.key))
        .length,
      ...cellStyle
    });
  });

  flushBlanks();
  return row;
};
