// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';

/**
 * Shared by the bank run's bucket tables (BankRunBucketTabs) and its
 * Reconciliation Summary list (BankReconSummaryList).
 */

/** The reference a run line carries - its normalized one, else the bank's. */
export const lineReferenceOf = (line) =>
  line?.normalizedReference || line?.bankReference || null;

/**
 * The one reference every line carries, trimmed - `null` when a line has none
 * or they differ. Several lines share one voucher account, so their account
 * suggestions (GlLinesByReference) need one reference to look up.
 */
export const sharedReferenceOf = (lines = []) => {
  const references = new Set(
    lines.map((line) => lineReferenceOf(line)?.trim() || null)
  );
  return references.size === 1 ? [...references][0] : null;
};

/**
 * What RectifyAndCreate reverses: the voucher (`transactionMasterId`) of every
 * GL entry under the line's reference - each voucher once, and none already
 * reversed. ALL of them, none kept (user, 2026-11-25: "rest transactions with
 * same reference will automatically go to rectifyTransMasterId"): the voucher
 * it posts replaces them, so keeping one would book the bank amount twice.
 */
export const rectifyTransMasterIdsOf = (glLines = []) => [
  ...new Set(
    glLines
      .filter((gl) => !gl?.isReversed && gl?.transactionMasterId)
      .map((gl) => String(gl.transactionMasterId))
  )
];

/** Lookups never change within a session, so never refetch them. */
export const ENUM_QUERY_OPTIONS = { staleTime: Infinity, cacheTime: Infinity };

/** What the backend sends for "no run" in a Guid field. */
const EMPTY_GUID = '00000000-0000-0000-0000-000000000000';

/**
 * A bank run's id. Same value, two names (both confirmed 2026-10-04): the
 * stored record (`BankReconciliationRun/Get/{runId}`) calls it `id`, the
 * `BankReconciliationRun/Start` response calls it `runId`. Lives here (moved
 * from BankRunSummaryCard, 2026-10-14) so useStartBankRun can read it without
 * the card -> Re-Run button -> hook -> card import cycle.
 */
export const bankRunIdOf = (data) => {
  const id = data?.id ?? data?.runId ?? null;
  return id && id !== EMPTY_GUID ? String(id) : null;
};

/**
 * The run statuses the approval workflow branches on (user, 2026-10-15):
 *   1 Draft            - the preparer's: Submit / Re-run / Cancel, and every
 *                        line action open;
 *   2 Pending Approval - the approver's: Approve / Send Back; every line
 *                        action CLOSED (the backend answers 409);
 *   3 Completed        - final: no buttons at all, no reopening, no
 *                        cancelling.
 * Values as the user gave them; each button is still enabled by the run's own
 * flag (canSubmit, canRerun, canCancel, canApprove, canSendBack).
 */
export const RUN_STATUS = {
  DRAFT: 1,
  PENDING_APPROVAL: 2,
  COMPLETED: 3
};

/** Only a draft's lines can be changed - every line action hangs on this. */
export const isRunDraft = (run) => Number(run?.status) === RUN_STATUS.DRAFT;

/**
 * Why a run's lines cannot be changed, for a run that is not a draft - null
 * for a draft (and while the run is still loading).
 */
export const runLockedNote = (run) => {
  if (!run || isRunDraft(run)) return null;
  switch (Number(run?.status)) {
    case RUN_STATUS.PENDING_APPROVAL:
      return 'Pending approval - lines cannot be changed';
    case RUN_STATUS.COMPLETED:
      return 'Completed - approved and final';
    default:
      return 'Not a draft - lines cannot be changed';
  }
};

/**
 * The run record's text fields the backend renamed (2026-10-15):
 *   blockedReason   -> submitBlockedReason  (why Submit is not allowed yet)
 *   rejectionReason -> sendBackReason       (the approver's reason for Send Back)
 *   submitWarning   -> balanceWarning       (never read by these screens)
 * Read through these so every screen agrees. Each falls back to the OLD name
 * while some environment's backend may still send it - drop the fallback once
 * every deployment has the rename.
 */
export const submitBlockedReasonOf = (run) =>
  run?.submitBlockedReason || run?.blockedReason || null;

export const sendBackReasonOf = (run) =>
  run?.sendBackReason || run?.rejectionReason || null;

/**
 * Revisiting a tab serves its lines from cache instead of refetching - the
 * query key carries run, bucket, page and size, so each is its own entry.
 * `cacheTime` is raised because only the active tab's query is mounted; the
 * others are inactive and would otherwise be collected after 5 minutes.
 *
 * ⚠ Unlike an OTA run, a bank run's lines are NOT immutable - every
 * BankReconciliationResolution endpoint changes them, so each resolve calls
 * useRefreshRun to invalidate these queries.
 */
export const LINES_QUERY_OPTIONS = {
  staleTime: Infinity,
  cacheTime: 30 * 60 * 1000
};

/**
 * Lines per page on a bank run's tabs (user, 2026-10-25): 100 to start, up to
 * 500. One list for the custom tables' pager (BankLinesPager) and the
 * DataTable tabs, so every tab offers the same sizes.
 */
export const LINES_PAGE_SIZE = 100;
export const LINES_PAGE_SIZES = [10, 20, 50, 100, 200, 300, 500];

/**
 * The Carried Items tab's request (BankCarriedItems), built in one place so
 * the tab's BADGE asks for exactly the same URL as the list's first page: one
 * React Query entry, one request (user, 2026-10-26 - the badge's own one-row
 * request doubled every visit).
 *
 * `excludeRunId` (user, 2026-10-26) left out the items this run created -
 * its own lines are already on its bucket tabs - so the tab listed only what
 * was carried IN from earlier periods. COMMENTED OUT 2026-11-25 (user): the
 * tab now lists every carried item of the account, this run's included. To
 * restore, swap the two URL lines below; callers still pass `runId`.
 * `statusParam` is an `isClosed` filter (BankCarriedItems' STATUS_FILTERS),
 * '' for all.
 */
export const carriedItemsTabUrl = ({
  bankAccountId,
  // eslint-disable-next-line no-unused-vars -- only read by excludeRunId, commented out 2026-11-25
  runId,
  page = 1,
  size = LINES_PAGE_SIZE,
  statusParam = ''
}) =>
  // `${API.BANK_RECON_RUN_CARRIED_ITEMS}?bankAccountId=${bankAccountId}&excludeRunId=${runId}&pageNumber=${page}&pageSize=${size}${statusParam}`;
  `${API.BANK_RECON_RUN_CARRIED_ITEMS}?bankAccountId=${bankAccountId}&pageNumber=${page}&pageSize=${size}${statusParam}`;

/**
 * Shared by the badge and the list, so one fetch serves both. Not refetched
 * on every visit any more: a resolve invalidates these queries anyway
 * (useRefreshRun matches `bankAccountId` and the run id in the URL), so a
 * short staleTime only skips the refetch of something just fetched - e.g.
 * landing on the run and opening the tab straight away.
 */
export const CARRIED_ITEMS_QUERY_OPTIONS = { staleTime: 30 * 1000 };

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
  // Open Items tab commented out 2026-10-10 (user): the backend does not send
  // bucket 6 for now. Restore with OPEN_ITEMS_BUCKET below.
  // // The FRONTEND's code for bucket 6 - see OPEN_ITEMS_BUCKET.
  // OPEN_ITEMS: 'OpenItems'
};

/*
 * Open Items tab COMMENTED OUT 2026-10-10 (user: "remove the Open Items tab and
 * its related logics, no need for that for the time being" - the backend is
 * not sending any bucket with value 6). Uncomment this, BUCKET_CODE.OPEN_ITEMS
 * above and the Open Items pieces in BankRunBucketTabs.jsx together.
 *
 * Open Items - bucket 6 (backend, 2026-10-10). A GL-side finding the user
 * marks as an open item (`MarkOpenItem`) moves here, to wait for next month's
 * statement.
 *
 * Agreed but NOT LIVE yet: the Buckets enum still stops at 5 and
 * `Lines?bucket=6` answers 400 ("The value '6' is invalid."). Its `code` has
 * not been given, so - unlike every other bucket - it is recognised by its
 * VALUE, and BUCKET_CODE.OPEN_ITEMS is the code the frontend gives it. Switch
 * to the backend's code once the enum carries it.
 */
// export const OPEN_ITEMS_BUCKET = 6;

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

/** `BankReconciliationEnum/MismatchReasons` codes. */
export const MISMATCH_REASON_CODE = {
  AMOUNT_DIFFERS: 'AmountDiffers',
  DIRECTION_DIFFERS: 'DirectionDiffers',
  AMBIGUOUS_CANDIDATES: 'AmbiguousCandidates',
  MANY_BANK_ONE_GL: 'ManyBankLinesOneGlEntry',
  ONE_BANK_MANY_GL: 'OneBankLineManyGlEntries',
  MANY_ON_BOTH_SIDES: 'ManyOnBothSides'
};

/**
 * The four ways a Mismatched line is resolved, by the endpoint each STARTS
 * with. Two of them are two user steps (see pendingStepFor).
 */
export const RESOLUTION = {
  CHOOSE_GL: 'chooseGl',
  // `Rectify`, then the singular `CreateVoucher` for the difference
  // (user, 2026-10-10).
  RECTIFY: 'rectify',
  ACCEPT_GROUP: 'acceptGroup',
  // Singular `CreateVoucher` with differenceOnly: true - posts the GAP only.
  CREATE_VOUCHER: 'createVoucher',
  // `RectifyAndCreate` - ONE request for "one bank line, several GL entries"
  // (user, 2026-11-25): reverses the line's GL entries and posts its voucher.
  RECTIFY_AND_CREATE: 'rectifyAndCreate'
};

/**
 * What each resolution's button says - what it will do, not just "Resolve".
 * Shared by the Mismatched tab's Action column and the Reconciliation
 * Summary's "Next:" hint, so the two always name the same step.
 */
export const RESOLUTION_LABEL = {
  [RESOLUTION.CHOOSE_GL]: 'Choose GL',
  [RESOLUTION.RECTIFY]: 'Rectify',
  [RESOLUTION.ACCEPT_GROUP]: 'Accept Group',
  [RESOLUTION.CREATE_VOUCHER]: 'Create Voucher',
  [RESOLUTION.RECTIFY_AND_CREATE]: 'Rectify & Create'
};

/**
 * How a finding is resolved.
 * Bank-side (a statement line with no GL entry - user, 2026-10-08):
 *   CreateVouchers - one line from its row button, or several at once picked
 *                    with the checkboxes; posted against a settlement
 *                    account the user picks. No Rectify here - that is the
 *                    Mismatched tab's (user, 2026-10-10).
 *   MarkAwaiting   - one line, whose GL entry is still to come; or several
 *                    ticked lines at once (MarkAwaitingBulk, 2026-10-12).
 * GL-side (a GL entry the statement has not shown yet):
 *   MarkOpenItem   - one line, expected on next month's statement; or several
 *                    ticked lines at once (MarkOpenItemBulk). Restored
 *                    2026-10-12 (user) - commented out 2026-10-10 as
 *                    deprecated, when the tab was read-only.
 */
export const FINDING_ACTION = {
  CREATE_VOUCHERS: 'createVouchers',
  MARK_AWAITING: 'markAwaiting',
  // The ticked lines at once - MarkAwaitingBulk (user, 2026-10-12).
  MARK_AWAITING_BULK: 'markAwaitingBulk',
  MARK_OPEN_ITEM: 'markOpenItem',
  // The ticked lines at once - MarkOpenItemBulk (user, 2026-10-12).
  MARK_OPEN_ITEM_BULK: 'markOpenItemBulk',
  // Either side: match the line with lines from the other side, chosen from
  // its `possibleMatchLineIds` (user, 2026-10-12) - BankManualMatchModal,
  // sent as MatchFindings (2026-10-13).
  MANUAL_MATCH: 'manualMatch'
};

/** Amounts are fixed-decimal strings; compare them to the poisha. */
const toAmount = (value) => {
  const number = parseFloat(value);
  return Number.isNaN(number) ? null : number;
};

/**
 * Do the bank side and the GL side of a line's group come to different
 * totals? Read off the group fields the backend sends (`groupBankTotal` /
 * `groupGlTotal`); when they are absent, off the line's own amount against
 * its GL entries. Compared as absolute values - the GL carries a sign for
 * its side, the bank line does not.
 */
export const groupTotalsDiffer = (line) => {
  let bankTotal = toAmount(line?.groupBankTotal);
  let glTotal = toAmount(line?.groupGlTotal);

  if (bankTotal === null || glTotal === null) {
    bankTotal = toAmount(line?.amount) ?? 0;
    glTotal = (Array.isArray(line?.glLines) ? line.glLines : []).reduce(
      (sum, gl) => sum + Math.abs(toAmount(gl?.drCrAmount) ?? 0),
      0
    );
  }

  return Math.abs(Math.abs(bankTotal) - Math.abs(glTotal)) >= 0.005;
};

/**
 * How a Mismatched line is resolved, by its mismatch reason CODE (agreed with
 * the user 2026-10-07):
 *   More than one candidate           -> ChooseGlEntry
 *   Amount / Direction differs        -> Rectify, then CreateVoucher for
 *                                        the difference (user, 2026-10-10)
 *   One bank line, several GL entries -> RectifyAndCreate, ONE request
 *                                        (user, 2026-11-25), when the totals
 *                                        differ, else AcceptGroup
 *   Several bank lines, one GL entry,
 *   Several on both sides             -> CreateVoucher (the GAP only), then
 *                                        the user's own AcceptGroup, when the
 *                                        totals differ, else AcceptGroup. A
 *                                        GROUP resolves as one - see
 *                                        groupResolutionFor (backend,
 *                                        2026-10-10; "several on both sides"
 *                                        was AcceptGroup only before)
 * `null` for a reason with no agreed resolution - the line gets no button
 * rather than a guessed one.
 *
 * "One bank line, several GL entries" history: the gap voucher + AcceptGroup
 * until 2026-11-24, Rectify -> CreateVoucher for a few hours that day (user:
 * confusing), then the gap voucher again, RectifyAndCreate from 2026-11-25. A
 * line whose gap voucher was already posted under the old flow
 * (`createdVoucherId`) keeps CreateVoucher, so its Accept Group is offered
 * (pendingStepFor) - RectifyAndCreate there would post a second voucher.
 */
export const resolutionFor = (line, reasonCode) => {
  switch (reasonCode) {
    case MISMATCH_REASON_CODE.AMBIGUOUS_CANDIDATES:
      return RESOLUTION.CHOOSE_GL;
    case MISMATCH_REASON_CODE.AMOUNT_DIFFERS:
    case MISMATCH_REASON_CODE.DIRECTION_DIFFERS:
      return RESOLUTION.RECTIFY;
    case MISMATCH_REASON_CODE.ONE_BANK_MANY_GL:
      if (!groupTotalsDiffer(line)) return RESOLUTION.ACCEPT_GROUP;
      return line?.createdVoucherId
        ? RESOLUTION.CREATE_VOUCHER
        : RESOLUTION.RECTIFY_AND_CREATE;
    case MISMATCH_REASON_CODE.MANY_ON_BOTH_SIDES:
    case MISMATCH_REASON_CODE.MANY_BANK_ONE_GL:
      return groupTotalsDiffer(line)
        ? RESOLUTION.CREATE_VOUCHER
        : RESOLUTION.ACCEPT_GROUP;
    default:
      return null;
  }
};

/** `BankReconciliationEnum/Actions` codes the screens branch on. */
export const ACTION_CODE = {
  RECTIFIED: 'Rectified'
};

/**
 * Rectified and still open: the line's voucher (CreateVoucher) is the step
 * left - Mismatched tab only. After Rectify the line stays in Mismatched with
 * `resolvedAction` 4 (Rectified) and `isResolved` false (user's rule,
 * 2026-10-10); a line with no recorded action still needs Rectify. Read off
 * the line, so it survives a page refresh.
 *
 * @param actionCode the CODE of the line's `resolvedAction`
 */
export const awaitsVoucherAfterRectify = (line, actionCode) =>
  actionCode === ACTION_CODE.RECTIFIED && !line?.isResolved;

/**
 * The step a two-step Mismatched resolution still has to do - a RESOLUTION
 * value, which is also the button's label - or `null` when none is half done:
 *
 *  - Create Voucher -> Accept Group: the gap voucher exists on this line
 *    (`createdVoucherId`, stamped per line - backend, 2026-10-08) but the line
 *    is still unresolved, so Accept Group is left.
 *  - Rectify -> Create Voucher: after Rectify the line stays in Mismatched
 *    (bucket 2) with `resolvedAction` 4 (Rectified) and `isResolved` false
 *    (user's rule, 2026-10-10), so Create Voucher is left and Rectify is not
 *    offered again. A line with no recorded action still gets Rectify.
 *    Read from the line, so it survives a page refresh.
 *
 * @param resolution the line's resolution by its mismatch reason (resolutionFor)
 * @param actionCode the CODE of the line's `resolvedAction`
 */
export const pendingStepFor = (line, resolution, actionCode) => {
  if (resolution === RESOLUTION.CREATE_VOUCHER) {
    return line?.createdVoucherId && !line?.isResolved
      ? RESOLUTION.ACCEPT_GROUP
      : null;
  }
  if (resolution === RESOLUTION.RECTIFY) {
    return awaitsVoucherAfterRectify(line, actionCode)
      ? RESOLUTION.CREATE_VOUCHER
      : null;
  }
  return null;
};

/**
 * How a GROUP of Mismatched lines resolves - reasons 4, 5 and 6, whose lines
 * share a `groupKey` (backend, 2026-10-10). ONE button for the whole group:
 * the request names any one member (`runLineId`) and resolves them all, so the
 * gap voucher is posted once, for the group's gap.
 *
 *   totals agree              -> Accept Group
 *   a member has its voucher  -> Accept Group (step 2 left - `pendingStep`)
 *   one bank line, several GL -> RectifyAndCreate, one request, nothing
 *                                pending after it (user, 2026-11-25)
 *   otherwise                 -> Create Voucher for the gap, then Accept Group
 *
 * Accept Group before the gap voucher is refused by the backend ("Post a
 * voucher for the difference first, then accept the group."), so the voucher
 * always comes first. The totals are the group's (`groupBankTotal` /
 * `groupGlTotal`, the same on every member) and arrive as STRINGS, so they are
 * compared numerically (groupTotalsDiffer), never with `===`.
 *
 * @param lines      the group's members on screen
 * @param reasonCode the group's mismatch reason CODE
 * @returns `{ resolution, pendingStep }`, both `null` once every member is
 *          resolved
 */
export const groupResolutionFor = (lines = [], { reasonCode = null } = {}) => {
  if (!lines.length || lines.every((line) => line?.isResolved)) {
    return { resolution: null, pendingStep: null };
  }
  if (!groupTotalsDiffer(lines[0])) {
    return { resolution: RESOLUTION.ACCEPT_GROUP, pendingStep: null };
  }
  const voucherPosted = lines.some((line) => line?.createdVoucherId);
  if (reasonCode === MISMATCH_REASON_CODE.ONE_BANK_MANY_GL && !voucherPosted) {
    return { resolution: RESOLUTION.RECTIFY_AND_CREATE, pendingStep: null };
  }
  return {
    resolution: RESOLUTION.CREATE_VOUCHER,
    pendingStep: voucherPosted ? RESOLUTION.ACCEPT_GROUP : null
  };
};
