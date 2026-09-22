/**
 * Bucket tabs for a reconciliation run.
 *
 * `ReconciliationEnum/Buckets` returns the members in VALUE order (Matched,
 * FareMismatched, Reconciled, CarryForward, Finding), which is not the order
 * they are read in: Reconciled belongs at the end, after everything that still
 * needs attention. The endpoint stays the source of the tab set and its
 * labels - this file only re-sorts it and attaches each tab's count.
 */

/**
 * Reading order, by the enum's own `code`.
 *
 * Matched on `code` rather than `value` because a code is a contract while an
 * int is an implementation detail - a renumbered enum would silently reorder
 * these, a renamed one falls back to API order and is obvious on screen.
 */
const BUCKET_DISPLAY_ORDER = [
  'finding',
  'carryforward',
  'faremismatched',
  'matched',
  'reconciled'
];

/**
 * Which run-summary field carries each bucket's count.
 *
 * The run response has no `reconciledCount` - a run produces nothing in that
 * bucket, since Reconciled is what a line becomes after someone acts on it.
 * Its tab therefore shows no count rather than a wrong 0, which is why this
 * map is allowed to miss a key.
 */
const BUCKET_COUNT_KEYS = {
  finding: 'findingCount',
  carryforward: 'carryForwardCount',
  faremismatched: 'fareMismatchedCount',
  matched: 'matchedCount',
  reconciled: 'reconciledCount'
};

const normaliseCode = (value) =>
  typeof value === 'string' ? value.trim().toLowerCase() : '';

/**
 * One tab per enum member: `{ value, label, code, count }`.
 *
 * Reads `{ value, name, code }` (the shape this endpoint actually returns) but
 * tolerates `id`/`text` too, matching `enumOptions.js`'s reasoning - the other
 * eight ReconciliationEnum endpoints have never been pinned down, and this one
 * should not become the reason a shape change goes unnoticed.
 *
 * @param bucketsResponse raw `useGET` payload, i.e. `{ data: [...] }`
 * @param runSummary      the run response's `data`, for the counts
 */
export const buildBucketTabs = (bucketsResponse, runSummary) => {
  const rows = Array.isArray(bucketsResponse?.data) ? bucketsResponse.data : [];

  const tabs = rows
    .map((row) => {
      const value = row?.value ?? row?.id ?? null;
      const code = normaliseCode(row?.code ?? row?.name);
      const countKey = BUCKET_COUNT_KEYS[code];

      return {
        value,
        code,
        label: row?.name ?? row?.text ?? row?.code ?? String(value ?? ''),
        // `undefined` (not 0) when the run reports no count for this bucket,
        // so the tab can omit the badge instead of claiming an empty result.
        count: countKey ? runSummary?.[countKey] : undefined
      };
    })
    // A tab with no value cannot be queried - `bucket=` would come back as the
    // whole run. `!= null` on purpose: 0 is a legitimate enum member.
    .filter((tab) => tab.value != null);

  // Unknown codes keep API order and sit AFTER the five known ones, so a bucket
  // added backend-side appears rather than vanishing.
  const rank = (tab) => {
    const index = BUCKET_DISPLAY_ORDER.indexOf(tab.code);
    return index === -1 ? BUCKET_DISPLAY_ORDER.length : index;
  };

  return tabs
    .map((tab, index) => ({ tab, index }))
    .sort((a, b) => rank(a.tab) - rank(b.tab) || a.index - b.index)
    .map(({ tab }) => tab);
};
