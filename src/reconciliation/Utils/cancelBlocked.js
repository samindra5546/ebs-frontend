/**
 * Can this record be cancelled - i.e. deleted? The backend's own answer,
 * carried on `BankStatementUpload/GetAll` and `BankReconciliationRun/GetAll`
 * rows (seen 2026-10-12): `canCancel` false, with `cancelBlockedReason`
 * saying why. For example:
 *  - an upload a run still uses: "A reconciliation was run on this statement
 *    (21 Sep 2026 to 21 Sep 2026, Draft). Cancel that first."
 *  - a run that posted vouchers: "This reconciliation created 93 vouchers
 *    (…). Cancelling would leave them in Accounting with nothing pointing at
 *    them. Re-run the period instead."
 *
 * Either one blocks (user, 2026-10-12), so a row with only the reason still
 * cannot be cancelled. A record with neither key - e.g. an older response -
 * is NOT blocked: the backend still refuses, and the modal shows why.
 */
export const isCancelBlocked = (record) =>
  record?.canCancel === false || Boolean(record?.cancelBlockedReason);

/**
 * The notes explaining a blocked Delete (2026-10-12): a tinted panel with a
 * coloured edge, in theme tokens. Not Bootstrap's `alert-info` - its colours
 * are fixed at build time, and its pale text was hard to read on the card.
 * `tone` is a theme colour name: 'info' or 'warning'.
 */
export const noteStyle = (tone = 'info') => ({
  backgroundColor: `color-mix(in srgb, var(--${tone}) 12%, var(--card-bg))`,
  borderLeft: `0.25rem solid var(--${tone})`,
  color: 'var(--text-main)'
});
