/**
 * Shared transition diff for the Voucher Access Control tabs.
 *
 * Every GlAccess update endpoint takes a DELTA (added / removed id lists), not
 * the full desired state, so each tab has to compare the user's working
 * selection against the flag the server sent back. Only rows that actually
 * changed side are sent - a row that was already granted and is still checked
 * belongs in neither list.
 *
 * `grantedKey` is what differs between tabs: the Voucher Type tab reads the
 * `mapped` flag, the Role and User tabs read `hasAccess`.
 */
export const diffSelection = (
  rows = [],
  checkedIds = new Set(),
  grantedKey = 'mapped'
) => {
  const added = [];
  const removed = [];

  (rows ?? []).forEach((row) => {
    if (!row?.id) return;

    const wasGranted = !!row?.[grantedKey];
    const isChecked = checkedIds.has(row.id);

    if (!wasGranted && isChecked) added.push(row.id);
    if (wasGranted && !isChecked) removed.push(row.id);
  });

  return { added, removed };
};

/** Ids of every row the server already considers granted. */
export const grantedIdsOf = (rows = [], grantedKey = 'mapped') =>
  (rows ?? [])
    .filter((row) => row?.[grantedKey] && row?.id)
    .map((row) => row.id);
