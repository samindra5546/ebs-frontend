// --- @accounting module ---
import amountFormatter from '@accounting/utils/other-text';

/**
 * Pure builders for the Employee Activity Report's DYNAMIC columns.
 *
 * The column set is not knowable at build time: it is one column per recon GL
 * the user filtered on, plus the API's own "TotalDr"/"TotalCr" roll-ups, and
 * which recon GLs exist differs per company. So every builder here derives its
 * shape from the response rather than from a fixed list.
 *
 * Kept as plain functions in their own file (no React, no hooks) because the
 * same derivation has to agree across three consumers - the on-screen table,
 * the PDF and the Excel export. One source, so they cannot drift.
 */

/**
 * The row key a balance entry contributes.
 *
 * Keyed by recon GL **ID**, never by name - the same rule the details view
 * already follows (`drCrGroupKey`). `reconGlName` is a display string and is
 * neither unique nor safe as a key:
 *
 * - **Not unique.** A company can hold two recon GLs under one name (seen in
 *   production: "Hub Consumables" as both 10051105021 and 10051404009). Both
 *   collapsed onto `Hub ConsumablesBalance`, giving TanStack two columns with
 *   the same id and React two children with the same key. React then leaves
 *   orphaned <th>/<td> nodes behind, which survive into the NEXT render - so
 *   switching to the details view inherited a stray leading header cell and
 *   every group header sat one column left of its own Debit/Credit pair.
 * - **Not dot-free.** TanStack reads a dotted `accessorKey` as a deep path, so
 *   a GL named "Other Misc. Expense" rendered empty cells; worse, it derives
 *   the column id as `accessorKey.replaceAll('.', '_')`, so that column's id
 *   never matched the raw key in `defaultHiddenColumns` and a zero-balance
 *   column could not be hidden.
 *
 * A GUID is unique and contains no dots, so both classes are closed at once.
 * The API's roll-up rows have no `reconGlId` and are still identified by the
 * first 7 characters of their name ("TotalDr"/"TotalCr").
 */
export const getKeyForIndicator = (item) =>
  item?.reconGlId
    ? `reconGl_${item?.reconGlId}`
    : item?.reconGlName?.substring(0, 7);

export const isRollupKey = (key) => key === 'TotalDr' || key === 'TotalCr';

/** Signed amount as an accounting figure: absolute value plus a Dr./Cr. suffix. */
export const displayAmount = (amount) => {
  if (!amount || isNaN(amount) || parseFloat(amount) === 0) return '-';

  const formatted = amountFormatter(Math.abs(amount));
  return amount > 0 ? `${formatted} Dr.` : `${formatted} Cr.`;
};

/** Roll-up totals are already one-sided, so they carry no Dr./Cr. suffix. */
export const formatBalanceCell = (key, value) =>
  isRollupKey(key) ? amountFormatter(Math.abs(value)) : displayAmount(value);

/**
 * Only the recon GLs the user actually filtered on, plus the roll-ups.
 *
 * The response can carry balances for recon GLs outside the current filter, so
 * without this the table would grow columns the user did not ask for.
 */
export const selectVisibleBalances = (
  grandTotalBalance = [],
  reconGlIds = []
) =>
  (grandTotalBalance ?? []).filter(
    (item) =>
      reconGlIds?.some((id) => id === item?.reconGlId) ||
      item?.reconGlName?.toLowerCase()?.startsWith('total')
  );

/** Total Dr before Total Cr; everything else keeps the API's own order. */
export const sortRollupsLast = (a, b) => {
  const keyA = a?.accessorKey ?? a?.key;
  const keyB = b?.accessorKey ?? b?.key;
  if (keyA === 'TotalCr' && keyB === 'TotalDr') return 1;
  if (keyA === 'TotalDr' && keyB === 'TotalCr') return -1;
  return 0;
};

export const rollupHeader = (reconGlName) =>
  reconGlName?.substring(0, 7) === 'TotalCr' ? 'Total Cr' : 'Total Dr';

/**
 * One flat row per employee, with every balance flattened onto its own key so
 * the dynamic columns can read it by `accessorKey`.
 */
export const buildRows = (accountWiseBalanceDetails = []) =>
  (accountWiseBalanceDetails ?? []).map((item) => {
    const row = {
      ...item,
      employeeNumber: item?.accountNumber,
      employeeName: item?.accountName,
      employeeCode: item?.code
    };

    (item?.reconGlWiseBalances ?? []).forEach((balance) => {
      const key = getKeyForIndicator(balance);
      row[key] = balance?.reconGlId
        ? displayAmount(balance?.balance)
        : amountFormatter(Math.abs(balance?.balance));
    });

    return row;
  });

/**
 * The two footer rows: this page's subtotal, then the whole-result grand total.
 *
 * `columnsArr` carries the grand totals (each dynamic column keeps its own
 * `value` from grandTotalBalance); `totalsArr` carries the page totals. Keys
 * present in neither are the leading label columns, which is what the
 * "Sub Total:"/"Grand Total:" cells span.
 */
export const buildFooterRows = (columnsArr = [], totalsArr = []) => {
  const columnKeys = columnsArr?.map((item) => item?.accessorKey) ?? [];
  const totalKeys = totalsArr?.map((item) => item?.key) ?? [];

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
      return {
        text: found ? formatBalanceCell(key, found.value) : '',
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

/** Where the "Sub Total:"/"Grand Total:" label sits in the on-screen footer. */
export const FOOTER_LABEL_KEY = 'employeeCode';

/**
 * pdfmake footer rows -> DataTable `footerRows` objects.
 *
 * The label cell is identified by having NO `accessorKey` (it is a colSpan over
 * the leading label columns), NOT by being at index 0. Those coincide only when
 * label columns actually exist - and when they don't, an index check silently
 * writes the first AMOUNT into the label slot and drops that amount's own
 * column from the footer.
 *
 * `labelKey` overrides where the label lands - the default column can itself be
 * unchecked in the table's settings panel, and the label would then be written
 * under a key the table no longer renders. Passing null drops the label rather
 * than parking it on an amount column.
 */
export const toTableFooterRows = (
  footerRows = [],
  labelKey = FOOTER_LABEL_KEY
) =>
  footerRows.map((cells) => {
    const row = {};
    cells.forEach((cell) => {
      if (cell?.accessorKey) row[cell.accessorKey] = cell.text;
      else if (cell?.text && labelKey) row[labelKey] = cell.text;
    });
    return row;
  });
