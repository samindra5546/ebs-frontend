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
