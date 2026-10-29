// --- third-party packages ---
import { useEffect, useMemo, useRef, useState } from 'react';
import { Nav } from 'react-bootstrap';
import {
  MdCompareArrows,
  MdEventRepeat,
  MdHistory,
  MdHourglassEmpty,
  MdPostAdd
} from 'react-icons/md';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import BankCarriedItems from '@reconciliation/components/BankCarriedItems';
import BankFindingResolveModal from '@reconciliation/components/BankFindingResolveModal';
import {
  FINDING_SELECT_COLUMN,
  FindingSelectionBar,
  FindingSelectionProvider,
  useFindingSelection
} from '@reconciliation/components/BankFindingSelection';
import BankManualMatchModal from '@reconciliation/components/BankManualMatchModal';
import BankPossibleMatchModal from '@reconciliation/components/BankPossibleMatchModal';
import BankReconSummaryList from '@reconciliation/components/BankReconSummaryList';
import BankRunLogModal from '@reconciliation/components/BankRunLogModal';
import BankRunPairedLines from '@reconciliation/components/BankRunPairedLines';
import BucketRuleNote from '@reconciliation/components/BucketRuleNote';
import CreatedVoucherNo from '@reconciliation/components/CreatedVoucherNo';
import useBankLineEnums from '@reconciliation/hooks/use-bank-line-enums.hook';
import useGET from '@reconciliation/hooks/use-get.hook';
import useRefreshRun from '@reconciliation/hooks/use-refresh-run.hook';
import useViewportFitHeight from '@reconciliation/hooks/use-viewport-fit-height.hook';
import {
  BUCKET_CODE,
  CARRIED_ITEMS_QUERY_OPTIONS,
  ENUM_QUERY_OPTIONS,
  FINDING_ACTION,
  LINES_PAGE_SIZE,
  LINES_PAGE_SIZES,
  LINES_QUERY_OPTIONS,
  carriedItemsTabUrl,
  isRunDraft,
  runLockedNote
  // OPEN_ITEMS_BUCKET - Open Items tab commented out 2026-10-10, see below.
} from '@reconciliation/Utils/bankReconLines';
import { lineLogSubtitle } from '@reconciliation/Utils/runLogs';

// --- other modules ---
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import {
  dateFormatter,
  formatDateWithTime12H
} from '@accounting/utilities/acc_dateFormatter';
import amountFormatter from '@accounting/utils/other-text';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

// --- local ---
import iconStyles from './IconButton.module.css';

const DEFAULT_PAGE = 1;

/**
 * The hardcoded last tab: every line of the run as the statement-vs-
 * resolution list in BankReconSummaryList. Not a bucket, so not a number.
 *
 * It replaced a panel on `BankReconciliationRun/Summary`, deprecated
 * 2026-10-05 (that endpoint was a cross-account overview, not this run's).
 */
const SUMMARY_TAB = 'summary';

/**
 * Hardcoded too (user, 2026-10-12): the account's carried items
 * (BankCarriedItems), before Reconciliation Summary. Its badge counts the OPEN
 * ones.
 */
const CARRIED_ITEMS_TAB = 'carriedItems';

/**
 * The other findings bucket - Possible Match's "All Findings" tab lists its
 * open lines (BankManualMatchModal, 2026-10-14).
 */
const OPPOSITE_FINDING_CODE = {
  [BUCKET_CODE.BANK_SIDE_FINDING]: BUCKET_CODE.GL_SIDE_FINDING,
  [BUCKET_CODE.GL_SIDE_FINDING]: BUCKET_CODE.BANK_SIDE_FINDING
};

/*
 * OPEN ITEMS TAB - COMMENTED OUT 2026-10-10 (user: "remove the Open Items tab
 * and its related logics, no need for that for the time being" - the backend
 * is not sending any bucket with value 6). Every piece of it in this file is
 * commented out with the same date: these two constants, its column entries,
 * its hint, the count query, the tab-list wiring, `isOpenItemsTab` and the
 * "could not be loaded" note. Uncomment them together with OPEN_ITEMS_BUCKET /
 * BUCKET_CODE.OPEN_ITEMS in Utils/bankReconLines.js. The GL Side tab's "Mark
 * as Open Item" action stays: MarkOpenItem is still a live endpoint.
 *
 * Open Items is bucket 6 (see OPEN_ITEMS_BUCKET), agreed with the backend but
 * not in the Buckets enum yet. Until the enum lists it, this stand-in tab is
 * added so the tab exists; once it does, the enum's own entry is used and this
 * one is not. Its lines request answers 400 until then, which shows an empty
 * tab with a note rather than an error.
 *
 * const OPEN_ITEMS_FALLBACK_TAB = {
 *   key: String(OPEN_ITEMS_BUCKET),
 *   bucket: OPEN_ITEMS_BUCKET,
 *   code: BUCKET_CODE.OPEN_ITEMS,
 *   label: 'Open Items'
 * };
 *
 * Bucket 6's requests fail with a 400 until the backend ships it - retrying
 * that three times on every visit (React Query's default) only slows the tab.
 *
 * const OPEN_ITEMS_QUERY_OPTIONS = { ...LINES_QUERY_OPTIONS, retry: false };
 */

/**
 * Which field of the run record counts each bucket, by the enum's `code` -
 * a code is a contract, an int an implementation detail.
 */
const BUCKET_COUNT_KEYS = {
  [BUCKET_CODE.MATCH]: 'matchedCount',
  [BUCKET_CODE.MISMATCHED]: 'mismatchedCount',
  [BUCKET_CODE.BANK_SIDE_FINDING]: 'bankSideFindingCount',
  [BUCKET_CODE.GL_SIDE_FINDING]: 'glSideFindingCount',
  [BUCKET_CODE.AWAITING]: 'awaitingCount'
};

/**
 * Line fields that duplicate others or are empty in most rows - declared, so
 * a user can reveal them from the table's settings panel, but hidden by
 * default. `amount` + `direction` restate Debit/Credit; `normalizedReference`
 * is the matcher's cleaned-up copy of Reference.
 */
const OPTIONAL_LINE_COLUMNS = [
  'amount',
  'normalizedReference',
  'bankChequeNumber'
];

/**
 * Columns a findings bucket can never fill, removed from that tab outright
 * (not just hidden - revealing them would only show an empty column).
 * Verified against every line of two live runs (2026-10-05):
 *  - a BANK-side finding has no GL entry and was never matched, so the GL
 *    Entries / Match Origin / Mismatch Reason fields are empty on all of them;
 *  - a GL-side finding has no statement line, so every bank field is empty -
 *    and its `rowOrder` (101 on a 100-line statement) is a position AFTER the
 *    statement, not a statement row, so Row would mislead.
 * Resolution columns stay on both: they are empty only until a line is
 * resolved.
 */
/*
 * The two findings tabs' entries below - and the two lists they used - are
 * commented out 2026-10-25: COLUMN_ORDER_BY_BUCKET now names exactly which
 * columns those tabs show (user), which leaves nothing here to exclude.
 * Uncomment them together if that list goes.
 *
 * const BANK_STATEMENT_COLUMN_IDS = [
 *   'rowOrder',
 *   'bankTransactionDate',
 *   'bankDescription',
 *   'bankReference',
 *   'bankChequeNumber',
 *   'bankDebitAmount',
 *   'bankCreditAmount',
 *   'bankRunningBalance'
 * ];
 * const MATCH_COLUMN_IDS = ['matchOriginName', 'mismatchReasonName'];
 */

/**
 * `lineDate` is the GL-side tab's Date - the only date such a line has. Every
 * other tab dates a line by its statement row (`bankTransactionDate`).
 */
const EXCLUDED_COLUMNS_BY_BUCKET = {
  // Superseded by COLUMN_ORDER_BY_BUCKET, 2026-10-25 - see above.
  // [BUCKET_CODE.BANK_SIDE_FINDING]: [
  //   'glEntriesText',
  //   ...MATCH_COLUMN_IDS,
  //   'lineDate'
  // ],
  // [BUCKET_CODE.GL_SIDE_FINDING]: [
  //   ...BANK_STATEMENT_COLUMN_IDS,
  //   ...MATCH_COLUMN_IDS,
  //   'createdVoucherNo'
  // ]
  // Open Items tab commented out 2026-10-10 (user): the backend sends no bucket 6 for now.
  // // Open Items are GL-side lines that were marked (see OPEN_ITEMS_BUCKET).
  // [BUCKET_CODE.OPEN_ITEMS]: [...BANK_STATEMENT_COLUMN_IDS, ...MATCH_COLUMN_IDS]
};
// Voucher No. is the bank-side tab's: only CreateVouchers posts a voucher
// from these tables (Awaiting's MarkAwaiting does not). Possible Matches is
// the two findings tabs' (2026-10-12), and so are the GL entries' own Debit /
// Credit (2026-10-25).
const DEFAULT_EXCLUDED_COLUMNS = [
  'lineDate',
  'createdVoucherNo',
  'glVoucherNoText',
  'possibleMatchCount',
  'glDebitAmount',
  'glCreditAmount'
];

/**
 * The table tabs show exactly these columns, in this order (user,
 * 2026-10-25: the findings tabs, then Awaiting GL Entry). Their other columns
 * are commented out here, not deleted - uncomment one to bring it back; its
 * definition stays in `columns`.
 */
const COLUMN_ORDER_BY_BUCKET = {
  [BUCKET_CODE.BANK_SIDE_FINDING]: [
    'sl',
    'rowOrder',
    'bankTransactionDate',
    'bankReference',
    'bankDebitAmount',
    'bankCreditAmount',
    'directionName',
    'bankDescription',
    'createdVoucherNo',
    'possibleMatchCount'
    // 'normalizedReference',
    // 'bankChequeNumber',
    // 'amount',
    // 'isResolved',
    // 'resolvedActionName',
    // 'resolvedDate',
    // 'remark'
  ],
  [BUCKET_CODE.GL_SIDE_FINDING]: [
    'sl',
    'lineDate',
    'normalizedReference',
    'glDebitAmount',
    'glCreditAmount',
    'directionName',
    'glVoucherNoText',
    'glEntriesText',
    'possibleMatchCount'
    // 'amount',
    // 'isResolved',
    // 'resolvedActionName',
    // 'resolvedDate',
    // 'remark'
  ],
  // Resolved / Resolved At read "Open Item" / "Awaiting At" on this tab.
  [BUCKET_CODE.AWAITING]: [
    'sl',
    'rowOrder',
    'bankTransactionDate',
    'bankDescription',
    'bankReference',
    'bankDebitAmount',
    'bankCreditAmount',
    'directionName',
    'isResolved',
    'resolvedDate'
    // 'normalizedReference',
    // 'bankChequeNumber',
    // 'amount',
    // 'matchOriginName',
    // 'mismatchReasonName',
    // 'glEntriesText',
    // 'resolvedActionName',
    // 'remark'
  ]
};

/**
 * Buckets shown as GL | bank PAIRS (BankRunPairedLines) instead of the
 * DataTable: a matched or mismatched line has BOTH sides, and reading them
 * side by side, with the explanation under each pair, is the point of these
 * two tabs. The findings / awaiting tabs have one side only and stay tables.
 */
const PAIRED_BUCKET_CODES = [BUCKET_CODE.MATCH, BUCKET_CODE.MISMATCHED];

/**
 * With no Debit/Credit columns, Amount and the reference are the GL-side
 * line's own figures, so nothing is hidden there by default.
 */
const HIDDEN_COLUMNS_BY_BUCKET = {
  [BUCKET_CODE.GL_SIDE_FINDING]: []
  // Open Items tab commented out 2026-10-10 (user): the backend sends no bucket 6 for now.
  // [BUCKET_CODE.OPEN_ITEMS]: []
};

/**
 * What a table tab is for - one line above it. A tab whose lines the user can
 * act on shows SELECTION_HINTS instead, inside its selection bar.
 */
const TAB_HINTS = {
  [BUCKET_CODE.GL_SIDE_FINDING]:
    'GL entries the bank statement has not shown yet.'
  // Open Items tab commented out 2026-10-10 (user): the backend sends no bucket 6 for now.
  // [BUCKET_CODE.OPEN_ITEMS]:
  //   "GL entries marked as open items - waiting for next month's statement."
};

/** The selection bar's hint, for a user who can resolve the tab's lines. */
const SELECTION_HINTS = {
  [BUCKET_CODE.BANK_SIDE_FINDING]:
    'Statement lines with no GL entry. Create a voucher for a line or mark it as awaiting its GL entry from its row, or tick several to do either for all of them together.',
  // Mark as Open Item restored 2026-10-12 (user), with a bulk version;
  // worded "Carried Item" since 2026-10-15 (user).
  [BUCKET_CODE.GL_SIDE_FINDING]:
    "GL entries the bank statement has not shown yet. Mark one as a carried item from its row when you expect it on next month's statement, or tick several to mark them together."
};

/**
 * The voucher a resolve posted for the line (`createdVoucherNo`, which Lines
 * rows carry beside `createdVoucherId` - seen 2026-10-10), with a copy
 * button. Module-level so the cell keeps its identity across renders.
 */
/**
 * How many lines the backend suggests this one could match
 * (`possibleMatchLineIds`, 2026-10-12) - green when there are some, the same
 * green as the row's Possible Match button.
 *
 * A button since 2026-10-28 (user): it opens BankPossibleMatchModal with the
 * line's `possibleMatchDetail`. A plain <button> with the shared icon-button
 * class for its focus ring - not a `.btn`, whose forced height would stretch
 * the row (see IconButton.module.css).
 */
const POSSIBLE_MATCH_PILL_STYLE = {
  display: 'inline-block',
  minWidth: '2rem',
  padding: '0.05rem 0.5rem',
  borderRadius: '1rem',
  fontWeight: 600,
  textAlign: 'center',
  border: '1px solid var(--success)',
  backgroundColor: 'color-mix(in srgb, var(--success) 15%, var(--card-bg))',
  color: 'var(--text-main)'
};

const PossibleMatchCount = ({ count, onOpen }) => {
  if (!count) return <span className="text-muted">0</span>;
  return (
    <button
      type="button"
      className={iconStyles.iconButton}
      style={{ ...POSSIBLE_MATCH_PILL_STYLE, cursor: 'pointer' }}
      title="Show the possible match"
      aria-label={`Show the possible match (${count})`}
      onClick={onOpen}
      data-testid="bank-possible-match-count">
      {count}
    </button>
  );
};

const VoucherNoCell = ({ getValue }) => (
  <CreatedVoucherNo voucherNo={getValue()} showLabel={false} />
);

/** A line's GL voucher numbers (`glLines[].transNo`), each once. */
const glVoucherNos = (glLines) => [
  ...new Set(glLines.map((gl) => gl?.transNo?.trim()).filter(Boolean))
];

/**
 * The GL entries' voucher numbers, each with a copy button (user,
 * 2026-10-29) - its own column beside Particular, so the number can be
 * copied from the table.
 */
const GlVoucherNoCell = ({ row }) => {
  const glLines = Array.isArray(row?.original?.glLines)
    ? row.original.glLines
    : [];
  const voucherNos = glVoucherNos(glLines);
  if (!voucherNos.length) return '';

  return (
    <div className="d-flex flex-column gap-1">
      {voucherNos.map((voucherNo) => (
        <CreatedVoucherNo
          key={voucherNo}
          voucherNo={voucherNo}
          showLabel={false}
        />
      ))}
    </div>
  );
};

/** An empty cell, rather than "0.00", for a missing amount. */
const amountCell = ({ getValue }) => {
  const value = getValue();
  return value === null || value === undefined || value === ''
    ? ''
    : amountFormatter(value);
};

/**
 * A GL-side line's own Debit / Credit, from its GL entries' signed
 * `drCrAmount` - positive a debit, negative a credit, as the paired tables
 * read it. `null` for a side with nothing on it, so the cell stays blank.
 */
const glDebitCredit = (glLines) =>
  glLines.reduce(
    (totals, gl) => {
      const amount = parseFloat(gl?.drCrAmount);
      if (Number.isNaN(amount) || amount === 0) return totals;
      return amount > 0
        ? { ...totals, debit: (totals.debit ?? 0) + amount }
        : { ...totals, credit: (totals.credit ?? 0) - amount };
    },
    { debit: null, credit: null }
  );

const amountColumn = (header, accessorKey) => ({
  header,
  accessorKey,
  cell: amountCell,
  meta: { align: 'right' },
  enableColumnFilter: false
});

/** An enum name resolved into the row (see `rows` below), as a column. */
const enumColumn = (header, accessorKey) => ({
  header,
  accessorKey,
  filterFn: 'customFilter'
});

/**
 * The voucher narrations (`genParticular`) of a line's GL entries, one per
 * distinct narration - legs of one voucher share it. Duplicates are dropped
 * from the text so the column's search matches what is on screen.
 */
const glNarrations = (glLines) => [
  ...new Set(glLines.map((gl) => gl?.genParticular?.trim()).filter(Boolean))
];

/**
 * The GL entries a line was matched against - `glLines`, an ARRAY per line -
 * as their voucher narration, with the leg's account name on hover (a text
 * attribute, never markup), as the paired Match / Mismatched tables show it.
 *
 * It was "voucher no. · date · amount" until 2026-10-29 (user): on Findings -
 * GL Side, the only tab showing this column, that restated the Reference,
 * Date and Dr. / Cr. columns beside it, while the narration - what the
 * voucher was for - was only on hover:
 *
 * <span key={gl?.id ?? index} title={gl?.genParticular ?? ''}>
 *   <span className="fw-semibold">{gl?.transNo || '-'}</span>
 *   {gl?.transDate ? ` · ${dateFormatter(gl.transDate)}` : ''}
 *   {gl?.drCrAmount != null && gl?.drCrAmount !== ''
 *     ? ` · ${amountFormatter(gl.drCrAmount)}`
 *     : ''}
 * </span>
 */
const GlEntriesCell = ({ row }) => {
  const glLines = Array.isArray(row?.original?.glLines)
    ? row.original.glLines
    : [];
  if (!glLines.length) return '';

  return (
    <div className="d-flex flex-column gap-1">
      {glNarrations(glLines).map((narration) => {
        const accountNames = [
          ...new Set(
            glLines
              .filter((gl) => gl?.genParticular?.trim() === narration)
              .map((gl) => gl?.accountParticular)
              .filter(Boolean)
          )
        ].join(', ');
        return (
          <span key={narration} title={accountNames}>
            {narration}
          </span>
        );
      })}
    </div>
  );
};

/**
 * The tab strip stays ONE row and scrolls sideways when it does not fit,
 * instead of Bootstrap's default wrapping - six tabs wrapped into three
 * uneven rows (172px tall) on a phone.
 *
 * Both overflow axes are set on purpose: `overflow-x: auto` alone makes the
 * browser compute `overflow-y` as auto too, and Bootstrap's `-1px` tab margin
 * then produces a stray vertical scrollbar. `position: relative` makes the
 * strip the tabs' offsetParent, which the centring below relies on.
 */
const TAB_STRIP_STYLE = {
  flexWrap: 'nowrap',
  overflowX: 'auto',
  overflowY: 'hidden',
  position: 'relative'
};

/** Each tab keeps its natural width and never breaks its label. */
const TAB_ITEM_STYLE = { flexShrink: 0 };
const TAB_LINK_STYLE = { whiteSpace: 'nowrap' };

/**
 * A bank run's lines, one tab per `BankReconciliationEnum/Buckets` member,
 * then a hardcoded Reconciliation Summary tab with all of them (see
 * SUMMARY_TAB). The bucket tabs are one `BankReconciliationRun/Lines` table,
 * differing only in `bucket`; the summary tab is BankReconSummaryList.
 *
 * The bucket tabs keep the enum's own order - Match, Mismatched, Findings
 * (Bank / GL side), Awaiting GL Entry - which already reads as the workflow,
 * so nothing is re-sorted here (unlike OTA's reconciliationBuckets.js). Each
 * bucket's count comes off the run record.
 *
 * Line columns are curated from a real `Lines` row (2026-10-04): the bank
 * side of the line, how it matched, the GL entries it matched (`glLines`),
 * and its resolution. The four enum ints are named through
 * use-bank-line-enums.hook.js.
 */
const BankRunBucketTabs = ({ runId, run }) => {
  const { data: bucketsResponse } = useGET(
    API.BANK_RECON_ENUM_BUCKETS,
    null,
    Boolean(runId),
    ENUM_QUERY_OPTIONS
  );

  /*
   * Open Items tab commented out 2026-10-10 (user): the backend sends no bucket 6 for now.
   *
   * How many lines are in Open Items. The run record has no count for bucket
   * 6 (2026-10-10), so it is counted with a one-row page; the run id in the
   * URL means a resolve refreshes it (useRefreshRun). `undefined` - no badge -
   * while bucket 6 is not live and the request fails.
   *
   * const { data: openItemsCountResponse } = useGET(
   *   `${API.BANK_RECON_RUN_LINES}?runId=${runId}&bucket=${OPEN_ITEMS_BUCKET}&pageNumber=1&pageSize=1`,
   *   null,
   *   Boolean(runId),
   *   OPEN_ITEMS_QUERY_OPTIONS
   * );
   * const openItemsCount = openItemsCountResponse?.data?.totalRecords;
   */

  /**
   * The Carried Items badge - how many rows that tab lists: all items, open
   * and closed, carried in from earlier periods (user, 2026-10-26). It reads
   * `totalRecords` off the SAME request as the tab's first page
   * (carriedItemsTabUrl), so landing here and opening the tab is one request,
   * not two. Until 2026-10-26 it was a separate one-row count of OPEN items
   * (`pageSize=1&isClosed=false`), refetched on opening the tab. A resolve
   * refreshes it (useRefreshRun).
   */
  const { data: carriedResponse } = useGET(
    carriedItemsTabUrl({ bankAccountId: run?.bankAccountId, runId }),
    null,
    Boolean(run?.bankAccountId) && Boolean(runId),
    CARRIED_ITEMS_QUERY_OPTIONS
  );
  const carriedCount = carriedResponse?.data?.totalRecords;

  const tabs = useMemo(() => {
    const buckets = (
      Array.isArray(bucketsResponse?.data) ? bucketsResponse.data : []
    )
      .filter((item) => item?.value != null)
      .map((item) => {
        // Open Items tab commented out 2026-10-10 (user): the backend sends no bucket 6 for now.
        // // Bucket 6 is recognised by value - its code is not known yet.
        // const isOpenItems = Number(item.value) === OPEN_ITEMS_BUCKET;
        return {
          key: String(item.value),
          bucket: item.value,
          // code: isOpenItems ? BUCKET_CODE.OPEN_ITEMS : (item?.code ?? null),
          code: item?.code ?? null,
          label: item?.name ?? item?.code ?? String(item.value),
          // `undefined` (no badge) when the run has no count for this bucket
          // - a missing figure must not read as 0.
          // count: isOpenItems
          //   ? openItemsCount
          //   : run?.[BUCKET_COUNT_KEYS[item?.code]]
          count: run?.[BUCKET_COUNT_KEYS[item?.code]]
        };
      });

    if (!buckets.length) return [];

    /**
     * Summary's badge is the sum of the bucket counts - every line sits in
     * exactly one bucket. Checked against real runs: 3+3+94+1+0 = 101 and
     * 1+0+121+0+0 = 122, each equal to that run's line total. Shown only when
     * EVERY bucket has a count; a partial sum would understate the total.
     */
    const counts = buckets.map((tab) => tab.count);
    const total = counts.every((count) => typeof count === 'number')
      ? counts.reduce((sum, count) => sum + count, 0)
      : undefined;

    // Open Items tab commented out 2026-10-10 (user): the backend sends no bucket 6 for now.
    // // Open Items until the enum lists bucket 6 (OPEN_ITEMS_FALLBACK_TAB).
    // // Added AFTER the total above: a bucket the enum does not have holds no
    // // lines, so leaving it out keeps the total exact.
    // const hasOpenItems = buckets.some(
    //   (tab) => tab.code === BUCKET_CODE.OPEN_ITEMS
    // );
    // const lineTabs = hasOpenItems
    //   ? buckets
    //   : [...buckets, { ...OPEN_ITEMS_FALLBACK_TAB, count: openItemsCount }];

    return [
      // ...lineTabs,
      ...buckets,
      // Not a bucket: left out of the Summary total above.
      {
        key: CARRIED_ITEMS_TAB,
        bucket: null,
        label: 'Carried Items',
        count: carriedCount
      },
      {
        key: SUMMARY_TAB,
        bucket: null,
        label: 'Reconciliation Summary',
        count: total
      }
    ];
  }, [bucketsResponse, run, carriedCount]); // + openItemsCount with the Open Items tab

  /** The buckets alone, for the summary list (it colours by bucket code). */
  const bucketTabs = useMemo(
    () => tabs.filter((tab) => tab.bucket != null),
    [tabs]
  );

  const [activeTab, setActiveTab] = useState(null);

  const tabStripRef = useRef(null);

  /**
   * Centres the active tab in the strip whenever it changes, so a tab tapped
   * while half off-screen comes fully into view. Scrolls the STRIP only -
   * `scrollIntoView` would also scroll the page vertically.
   */
  useEffect(() => {
    const strip = tabStripRef.current;
    const active = strip?.querySelector('.nav-link.active');
    if (!strip || !active) return;

    strip.scrollTo({
      left: active.offsetLeft - (strip.clientWidth - active.offsetWidth) / 2,
      behavior: 'smooth'
    });
  }, [activeTab]);

  const [page, setPage] = useState(DEFAULT_PAGE);
  const [size, setSize] = useState(LINES_PAGE_SIZE);

  /**
   * The DataTable tabs fill the window like Match / Mismatched do (user,
   * 2026-10-25), rather than DataTable's fixed 600px.
   */
  const [tableHeight, paginationRef] = useViewportFitHeight();

  // Settle on the first tab once the bucket list arrives - and back onto it if
  // the active tab ever stops being one of the tabs.
  useEffect(() => {
    if (!tabs.length) return;
    if (tabs.some((tab) => tab.key === activeTab)) return;
    setActiveTab(tabs[0].key);
    setPage(DEFAULT_PAGE);
  }, [tabs, activeTab]);

  const activeTabEntry = tabs.find((tab) => tab.key === activeTab);
  const activeBucket = activeTabEntry?.bucket;
  const activeCode = activeTabEntry?.code ?? null;
  // Open Items tab commented out 2026-10-10 (user): the backend sends no bucket 6 for now.
  // // Open Items are GL-side lines too - same columns, same labels.
  // const isOpenItemsTab = activeCode === BUCKET_CODE.OPEN_ITEMS;
  // const isGlSideTab =
  //   activeCode === BUCKET_CODE.GL_SIDE_FINDING || isOpenItemsTab;
  const isGlSideTab = activeCode === BUCKET_CODE.GL_SIDE_FINDING;
  const isBankSideTab = activeCode === BUCKET_CODE.BANK_SIDE_FINDING;
  const isAwaitingTab = activeCode === BUCKET_CODE.AWAITING;
  const isPairedTab = PAIRED_BUCKET_CODES.includes(activeCode);
  const isTableTab = activeBucket != null && !isPairedTab;
  const isSummaryTab = activeTab === SUMMARY_TAB;
  const isCarriedItemsTab = activeTab === CARRIED_ITEMS_TAB;

  // Everything in the URL with `null` params, so the query KEY is the URL and
  // each run/bucket/page is its own cache entry. The summary tab fetches its
  // own (BankReconSummaryList), so this one is for bucket tabs only.
  // `isError: linesFailed` and the OPEN_ITEMS_QUERY_OPTIONS switch went with
  // the Open Items tab (commented out 2026-10-10) - only its note read them.
  const { data, isFetching } = useGET(
    `${API.BANK_RECON_RUN_LINES}?runId=${runId}&bucket=${activeBucket}&pageNumber=${page}&pageSize=${size}`,
    null,
    Boolean(runId) && isTableTab,
    // isOpenItemsTab ? OPEN_ITEMS_QUERY_OPTIONS : LINES_QUERY_OPTIONS
    LINES_QUERY_OPTIONS
  );

  const lines = data?.data ?? null;

  const { directionNames, matchOriginNames, mismatchReasonNames, actionNames } =
    useBankLineEnums(Boolean(runId));

  // Resolving has its own code, Resolve (7200) - it was Update until
  // 2026-10-11.
  const { hasPermission: hasResolvePermission } = useAccessPermission(
    AccountingComponentCode.ResolveReconciliation
  );

  /**
   * Bank-side findings - statement lines with no GL entry - are resolved from
   * this table (user, 2026-10-08): Create Voucher / Mark Awaiting per row, and
   * Create Vouchers / Mark Awaiting (MarkAwaitingBulk, 2026-10-12) for several
   * lines ticked with the checkboxes. No Rectify
   * here - that is the Mismatched tab's (user, 2026-10-10).
   */
  /**
   * Only a DRAFT's lines can be changed (approval workflow, user,
   * 2026-10-15): Pending Approval and Completed close every line action - the
   * backend answers 409 - so the buttons, the checkboxes and the modals go.
   */
  const isRunOpen = isRunDraft(run);

  const canResolveFindings = isBankSideTab && hasResolvePermission && isRunOpen;

  /**
   * A GL-side finding is resolved by marking it an open item - it waits for
   * next month's statement (user, 2026-10-10): per row (MarkOpenItem), or
   * several ticked lines at once (MarkOpenItemBulk). Restored 2026-10-12
   * (user) - commented out 2026-10-10 as deprecated.
   */
  const canMarkOpenItems = isGlSideTab && hasResolvePermission && isRunOpen;

  /** Either findings tab whose lines the user can act on - checkboxes + bar. */
  const canSelectLines = canResolveFindings || canMarkOpenItems;

  /** The finding modal that is open: `{ action, lines }`. */
  const [findingAction, setFindingAction] = useState(null);

  /** The line whose activity log is open (user, 2026-10-15). */
  const [logLine, setLogLine] = useState(null);

  /** The line whose possible-match detail is open (user, 2026-10-28). */
  const [matchDetailLine, setMatchDetailLine] = useState(null);

  /** A resolve makes the whole run stale - see useRefreshRun. */
  const refreshRun = useRefreshRun(runId, run?.bankAccountId);

  /**
   * The page's rows with the four enum ints named INTO the data. Not in a
   * column `accessorFn`: TanStack caches accessor results per row until the
   * data array changes, so a lookup landing after the lines would leave the
   * raw int stuck on screen. A new array whenever a lookup arrives is what
   * refreshes it - and sorting / search then work on the visible name. Falls
   * back to the raw int while a lookup is in flight.
   */
  const rows = useMemo(() => {
    const name = (names, value) =>
      value === null || value === undefined
        ? ''
        : (names.get(String(value)) ?? String(value));

    return (lines?.data ?? []).map((line) => {
      const glLines = Array.isArray(line?.glLines) ? line.glLines : [];
      const glTotals = glDebitCredit(glLines);
      return {
        ...line,
        directionName: name(directionNames, line?.direction),
        matchOriginName: name(matchOriginNames, line?.matchOrigin),
        mismatchReasonName: name(mismatchReasonNames, line?.mismatchReason),
        resolvedActionName: name(actionNames, line?.resolvedAction),
        possibleMatchCount: Array.isArray(line?.possibleMatchLineIds)
          ? line.possibleMatchLineIds.length
          : 0,
        // Searchable text for the GL columns - their cells render the lists.
        glVoucherNoText: glVoucherNos(glLines).join(', '),
        glEntriesText: glNarrations(glLines).join(', '),
        // The GL-side tab's Debit / Credit - its bank ones are always empty.
        glDebitAmount: glTotals.debit,
        glCreditAmount: glTotals.credit
      };
    });
  }, [
    lines,
    directionNames,
    matchOriginNames,
    mismatchReasonNames,
    actionNames
  ]);

  const selection = useFindingSelection(rows);
  const { clear: clearSelection, removeLines } = selection;

  /** The other findings tab, for Possible Match's "All Findings" tab. */
  const oppositeFindingTab = bucketTabs.find(
    (tab) => tab.code === OPPOSITE_FINDING_CODE[activeCode]
  );

  /**
   * Per-row actions: the resolving ones for an open finding only, then the
   * line's activity log on EVERY row, in every status (user, 2026-10-15) -
   * reading it changes nothing.
   */
  const findingActionIcons = useMemo(() => {
    const isOpen = (row) => !row?.original?.isResolved;

    const logAction = {
      icon: <MdHistory size={16} />,
      tooltip: 'Line activity log',
      bgColor: 'btn-secondary',
      testId: 'bank-line-log',
      // DataTable renders an action only when `isShow` says so - leaving it
      // out hides the button.
      isShow: () => true,
      handler: (line) => setLogLine(line)
    };

    /**
     * First on both findings tabs (2026-10-12): matching is the resolution to
     * try before posting a voucher or carrying the line. The modal picks from
     * the line's suggestions, the other side's findings and earlier carried
     * items.
     */
    const matchAction = {
      icon: <MdCompareArrows size={16} />,
      tooltip: isGlSideTab
        ? 'Possible Match with Bank Line'
        : 'Possible Match with GL Entry',
      bgColor: 'btn-success',
      testId: 'bank-finding-match',
      // Every open line (2026-10-14): besides the line's own suggestions the
      // modal can pick from all of the other side's findings and from earlier
      // carried items, so it is useful without suggestions too.
      isShow: isOpen,
      handler: (line) =>
        setFindingAction({ action: FINDING_ACTION.MANUAL_MATCH, lines: [line] })
    };

    if (canMarkOpenItems) {
      return [
        matchAction,
        {
          icon: <MdEventRepeat size={16} />,
          tooltip: 'Mark as Carried Item',
          bgColor: 'btn-primary',
          testId: 'bank-finding-mark-open-item',
          isShow: isOpen,
          handler: (line) =>
            setFindingAction({
              action: FINDING_ACTION.MARK_OPEN_ITEM,
              lines: [line]
            })
        },
        logAction
      ];
    }
    if (!canResolveFindings) return [logAction];
    return [
      matchAction,
      {
        icon: <MdPostAdd size={16} />,
        tooltip: 'Create Voucher',
        bgColor: 'btn-primary',
        testId: 'bank-finding-create-voucher',
        isShow: isOpen,
        handler: (line) =>
          setFindingAction({
            action: FINDING_ACTION.CREATE_VOUCHERS,
            lines: [line]
          })
      },
      {
        icon: <MdHourglassEmpty size={16} />,
        tooltip: 'Mark Awaiting GL Entry',
        bgColor: 'btn-warning',
        testId: 'bank-finding-mark-awaiting',
        isShow: isOpen,
        handler: (line) =>
          setFindingAction({
            action: FINDING_ACTION.MARK_AWAITING,
            lines: [line]
          })
      },
      logAction
    ];
  }, [canResolveFindings, canMarkOpenItems, isGlSideTab]);

  const columns = useMemo(() => {
    const allColumns = [
      {
        header: 'SL',
        accessorKey: 'sl',
        size: 50,
        cell: ({ row }) => row.index + 1 + size * (page - 1),
        enableSorting: false,
        enableGlobalFilter: false,
        enableColumnFilter: false
      },
      {
        // Position in the statement file - what a user cross-checks against
        // the statement itself.
        header: 'Row',
        accessorKey: 'rowOrder',
        size: 70,
        enableColumnFilter: false
      },
      {
        header: 'Date',
        accessorKey: 'bankTransactionDate',
        cell: ({ getValue }) => dateFormatter(getValue()) || '',
        enableColumnFilter: false
      },
      {
        // GL-side tab only (see COLUMN_ORDER_BY_BUCKET).
        header: 'Date',
        accessorKey: 'lineDate',
        cell: ({ getValue }) => dateFormatter(getValue()) || '',
        enableColumnFilter: false
      },
      {
        header: 'Description',
        accessorKey: 'bankDescription',
        size: 280,
        filterFn: 'customFilter'
      },
      {
        header: 'Reference',
        accessorKey: 'bankReference',
        size: 220,
        filterFn: 'customFilter'
      },
      {
        // On the GL-side tab there is no bank reference beside it, so it is
        // simply the line's Reference (the GL entry's reference code).
        header: isGlSideTab ? 'Reference' : 'Normalized Reference',
        accessorKey: 'normalizedReference',
        filterFn: 'customFilter'
      },
      {
        header: 'Cheque No.',
        accessorKey: 'bankChequeNumber',
        filterFn: 'customFilter'
      },
      amountColumn('Debit', 'bankDebitAmount'),
      amountColumn('Credit', 'bankCreditAmount'),
      // GL-side tab only (see DEFAULT_EXCLUDED_COLUMNS).
      amountColumn('Debit', 'glDebitAmount'),
      amountColumn('Credit', 'glCreditAmount'),
      // amountColumn('Running Balance', 'bankRunningBalance'),
      amountColumn('Amount', 'amount'),
      enumColumn('Direction', 'directionName'),

      enumColumn('Match Origin', 'matchOriginName'),
      enumColumn('Mismatch Reason', 'mismatchReasonName'),
      {
        // GL-side tab only (see COLUMN_ORDER_BY_BUCKET).
        header: 'Voucher No.',
        accessorKey: 'glVoucherNoText',
        cell: GlVoucherNoCell,
        filterFn: 'customFilter'
      },
      {
        // "GL Entries" until 2026-10-29 (user) - it shows the narration now.
        header: 'Particular',
        accessorKey: 'glEntriesText',
        size: 300,
        cell: GlEntriesCell,
        filterFn: 'customFilter'
      },
      {
        // Awaiting GL Entry's lines are open items waiting for their GL
        // entry, and the date is when they were marked so (user, 2026-10-25).
        header: isAwaitingTab ? 'Open Item' : 'Resolved',
        accessorKey: 'isResolved',
        cell: ({ getValue }) => (getValue() ? 'Yes' : 'No'),
        meta: { align: 'center' },
        enableColumnFilter: false
      },
      enumColumn('Resolved Action', 'resolvedActionName'),
      {
        // Bank-side tab only (see COLUMN_ORDER_BY_BUCKET).
        header: 'Voucher No.',
        accessorKey: 'createdVoucherNo',
        cell: VoucherNoCell,
        filterFn: 'customFilter'
      },
      {
        header: isAwaitingTab ? 'Awaiting At' : 'Resolved At',
        accessorKey: 'resolvedDate',
        cell: ({ getValue }) => formatDateWithTime12H(getValue()) || '',
        enableColumnFilter: false
      },
      {
        header: 'Remark',
        accessorKey: 'remark',
        size: 220,
        filterFn: 'customFilter'
      },
      {
        // Findings tabs only (see DEFAULT_EXCLUDED_COLUMNS).
        header: 'Possible Matches',
        accessorKey: 'possibleMatchCount',
        cell: ({ row, getValue }) => (
          <PossibleMatchCount
            count={getValue()}
            onOpen={() => setMatchDetailLine(row.original)}
          />
        ),
        size: 130,
        meta: { align: 'center' },
        enableColumnFilter: false
      }
    ];

    // A tab with a column list: exactly those columns, in that order. Any
    // other tab: every column but its exclusions.
    const order = COLUMN_ORDER_BY_BUCKET[activeCode];
    const lineColumns = order
      ? order
          .map((key) => allColumns.find((column) => column.accessorKey === key))
          .filter(Boolean)
      : allColumns.filter(
          (column) =>
            !(
              EXCLUDED_COLUMNS_BY_BUCKET[activeCode] ?? DEFAULT_EXCLUDED_COLUMNS
            ).includes(column.accessorKey)
        );

    return canSelectLines
      ? [FINDING_SELECT_COLUMN, ...lineColumns]
      : lineColumns;
  }, [page, size, activeCode, isGlSideTab, isAwaitingTab, canSelectLines]);

  if (!tabs.length) return null;

  return (
    <div className="mt-4">
      <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
        <h5 className="mb-0">Reconciliation Lines</h5>
        {/* The run's unresolved total - the one tally kept after the summary
            card's count tiles went (user, 2026-10-10); the per-bucket counts
            are on the tabs below. Refreshes with the run after a resolve. */}
        {typeof run?.unresolvedCount === 'number' && (
          <span
            className={`badge ${run.unresolvedCount > 0 ? 'bg-danger text-white' : 'bg-success text-white'}`}
            data-testid="bank-run-unresolved">
            {run.unresolvedCount > 0
              ? `${run.unresolvedCount.toLocaleString()} unresolved`
              : 'All resolved'}
          </span>
        )}
        {/* Why there are no line actions on a run that is not a draft. */}
        {runLockedNote(run) && (
          <span
            className="badge bg-secondary text-white"
            data-testid="bank-run-locked">
            {runLockedNote(run)}
          </span>
        )}
      </div>

      <Nav
        ref={tabStripRef}
        variant="tabs"
        style={TAB_STRIP_STYLE}
        activeKey={activeTab ?? ''}
        onSelect={(key) => {
          if (!key || key === activeTab) return;
          setActiveTab(key);
          // A new bucket is a different result set, so page 1 - which is also
          // what makes revisiting a tab a cache hit.
          setPage(DEFAULT_PAGE);
          // A selection belongs to the bank-side tab it was made on.
          clearSelection();
          // The badge's own refetch on opening Carried Items, commented out
          // 2026-10-26: the badge now shares the tab's request, so it
          // refreshes with the list.
          // if (key === CARRIED_ITEMS_TAB) refetchOpenCarried();
        }}>
        {tabs.map((tab) => (
          <Nav.Item key={tab.key} style={TAB_ITEM_STYLE}>
            <Nav.Link eventKey={tab.key} style={TAB_LINK_STYLE}>
              {tab.label}
              {typeof tab.count === 'number' && (
                <span className="badge bg-secondary ms-2">
                  {tab.count.toLocaleString()}
                </span>
              )}
            </Nav.Link>
          </Nav.Item>
        ))}
      </Nav>

      <div className="pt-3">
        {/* The matcher's rule for this bucket (user, 2026-10-14) - bucket
            tabs only; Carried Items and the Summary are not buckets. */}
        {activeBucket != null && <BucketRuleNote code={activeCode} />}
        {isSummaryTab && (
          <BankReconSummaryList runId={runId} run={run} buckets={bucketTabs} />
        )}
        {isCarriedItemsTab && <BankCarriedItems run={run} runId={runId} />}
        {isPairedTab && (
          <BankRunPairedLines
            // Remounted per tab, so search / paging start fresh.
            key={activeTab}
            runId={runId}
            run={run}
            bucket={activeBucket}
            code={activeCode}
          />
        )}
        {isTableTab && (
          <FindingSelectionProvider value={selection}>
            {TAB_HINTS[activeCode] && !canSelectLines && (
              <p className="fs-12 text-muted mb-2">{TAB_HINTS[activeCode]}</p>
            )}
            {/* Open Items tab commented out 2026-10-10 (user): the backend
                sends no bucket 6 for now.
            Until bucket 6 ships, its request is refused - say so rather
                than leave an empty table that reads as "no open items".
            {isOpenItemsTab && linesFailed && (
              <p
                className="fs-12 fw-semibold mb-2"
                data-testid="bank-open-items-unavailable">
                Open Items could not be loaded - the server may not provide this
                tab yet.
              </p>
            )} */}
            {canResolveFindings && (
              <FindingSelectionBar
                hint={SELECTION_HINTS[activeCode]}
                actions={[
                  {
                    label: 'Mark Awaiting',
                    // Yellow, like the row's Mark Awaiting GL Entry button.
                    variant: 'warning',
                    testId: 'bank-finding-mark-awaiting-bulk',
                    onClick: (selectedLines) =>
                      setFindingAction({
                        action: FINDING_ACTION.MARK_AWAITING_BULK,
                        lines: selectedLines
                      })
                  },
                  {
                    label: 'Create Vouchers',
                    testId: 'bank-finding-create-vouchers',
                    onClick: (selectedLines) =>
                      setFindingAction({
                        action: FINDING_ACTION.CREATE_VOUCHERS,
                        lines: selectedLines
                      })
                  }
                ]}
              />
            )}
            {canMarkOpenItems && (
              <FindingSelectionBar
                hint={SELECTION_HINTS[activeCode]}
                actions={[
                  {
                    label: 'Mark as Carried Items',
                    testId: 'bank-finding-mark-open-item-bulk',
                    onClick: (selectedLines) =>
                      setFindingAction({
                        action: FINDING_ACTION.MARK_OPEN_ITEM_BULK,
                        lines: selectedLines
                      })
                  }
                ]}
              />
            )}
            <DataTable
              // Remounted per tab, so one tab's filters, sorting and column
              // visibility do not carry into the next.
              key={activeTab}
              columns={columns}
              data={rows}
              actionIcons={findingActionIcons}
              page={page}
              size={size}
              setPage={setPage}
              setSize={setSize}
              isLoading={isFetching}
              totalPages={lines?.totalPages}
              totalRecords={lines?.totalRecords}
              pageSizeOptions={LINES_PAGE_SIZES}
              maxHeight={tableHeight}
              paginationRef={paginationRef}
              defaultHiddenColumns={
                HIDDEN_COLUMNS_BY_BUCKET[activeCode] ?? OPTIONAL_LINE_COLUMNS
              }
              isHeaderSticky={true}
            />
          </FindingSelectionProvider>
        )}
      </div>

      {matchDetailLine && (
        <BankPossibleMatchModal
          line={matchDetailLine}
          onClose={() => setMatchDetailLine(null)}
        />
      )}

      {logLine && (
        <BankRunLogModal
          runId={runId}
          runLineId={logLine.id}
          subtitle={lineLogSubtitle(logLine)}
          onClose={() => setLogLine(null)}
        />
      )}

      {/* Never on a locked run, even if one was open when it got locked. */}
      {isRunOpen && findingAction?.action === FINDING_ACTION.MANUAL_MATCH && (
        <BankManualMatchModal
          line={findingAction.lines[0]}
          run={run}
          runId={runId}
          oppositeBucket={oppositeFindingTab?.bucket}
          oppositeLabel={oppositeFindingTab?.label}
          onClose={() => setFindingAction(null)}
          onResolved={(ids) => {
            removeLines(ids);
            refreshRun();
          }}
        />
      )}
      {isRunOpen &&
        findingAction &&
        findingAction.action !== FINDING_ACTION.MANUAL_MATCH && (
          <BankFindingResolveModal
            lines={findingAction.lines}
            action={findingAction.action}
            run={run}
            onClose={() => setFindingAction(null)}
            onResolved={(ids) => {
              removeLines(ids);
              refreshRun();
            }}
          />
        )}
    </div>
  );
};

export default BankRunBucketTabs;
