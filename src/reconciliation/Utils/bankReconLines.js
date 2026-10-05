/**
 * Shared by the bank run's bucket tables (BankRunBucketTabs) and its
 * Reconciliation Summary list (BankReconSummaryList).
 */

/** Lookups never change within a session, so never refetch them. */
export const ENUM_QUERY_OPTIONS = { staleTime: Infinity, cacheTime: Infinity };

/**
 * Revisiting a tab serves its lines from cache instead of refetching - the
 * query key carries run, bucket, page and size, so each is its own entry.
 * `cacheTime` is raised because only the active tab's query is mounted; the
 * others are inactive and would otherwise be collected after 5 minutes.
 *
 * ⚠ Unlike an OTA run, a bank run's lines are NOT immutable - the
 * BankReconciliationResolution endpoints (MarkAwaiting / Remark / Reset)
 * change them. Whatever wires those actions up must invalidate these queries.
 */
export const LINES_QUERY_OPTIONS = {
  staleTime: Infinity,
  cacheTime: 30 * 60 * 1000
};

/**
 * `BankReconciliationEnum/Buckets` codes. Buckets are matched on `code` - a
 * code is a contract, an int an implementation detail.
 */
export const BUCKET_CODE = {
  MATCH: 'Match',
  MISMATCHED: 'Mismatched',
  BANK_SIDE_FINDING: 'BankSideFinding',
  GL_SIDE_FINDING: 'GlSideFinding',
  AWAITING: 'Awaiting'
};

/**
 * The buckets whose UNRESOLVED lines still need a person to decide - shown
 * yellow ("To Check") and counted as open on the Reconciliation Summary.
 * Everything else (matched, GL-side open items, awaiting GL entry, anything
 * resolved) is green.
 *
 * ⚠ Interim rule, agreed 2026-10-05 until the approval workflow's endpoint is
 * live. It is a DISPLAY rule only: whether the run may be submitted is decided
 * by the backend's own `canSubmit`, which today blocks on mismatches alone -
 * so the two can disagree (a run with open bank-side findings can still be
 * submittable).
 */
export const DECISION_BUCKET_CODES = [
  BUCKET_CODE.MISMATCHED,
  BUCKET_CODE.BANK_SIDE_FINDING
];

/**
 * @param line      a `BankReconciliationRun/Lines` row
 * @param bucketCode the line's bucket CODE (resolved from its int)
 */
export const needsDecision = (line, bucketCode) =>
  !line?.isResolved && DECISION_BUCKET_CODES.includes(bucketCode);

/**
 * The GL entries a line was settled against: the ones the matcher SELECTED,
 * else all of them. On a Mismatched line nothing is selected (`isSelected`
 * false), so this returns the candidate entry the line was compared with.
 */
export const settledGlLines = (line) => {
  const glLines = Array.isArray(line?.glLines) ? line.glLines : [];
  const selected = glLines.filter((gl) => gl?.isSelected);
  return selected.length ? selected : glLines;
};
