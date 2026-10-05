// --- third-party packages ---
import { useEffect, useMemo, useState } from 'react';
import { Nav } from 'react-bootstrap';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useBankLineEnums from '@reconciliation/hooks/use-bank-line-enums.hook';
import useGET from '@reconciliation/hooks/use-get.hook';

// --- other modules ---
import DataTable from '@accounting/components/common/DataTable/DataTable';
import {
  dateFormatter,
  formatDateWithTime12H
} from '@accounting/utilities/acc_dateFormatter';
import amountFormatter from '@accounting/utils/other-text';

const DEFAULT_PAGE = 1;
const DEFAULT_SIZE = 20;

/**
 * The hardcoded last tab: EVERY line of the run, all buckets together - the
 * same `Lines` call with `bucket` left off. Not a bucket, so not a number.
 *
 * It replaced a panel on `BankReconciliationRun/Summary`, deprecated
 * 2026-10-05 (that endpoint was a cross-account overview, not this run's).
 */
const SUMMARY_TAB = 'summary';

/** Lookups never change within a session, so never refetch them. */
const ENUM_QUERY_OPTIONS = { staleTime: Infinity, cacheTime: Infinity };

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
const LINES_QUERY_OPTIONS = {
  staleTime: Infinity,
  cacheTime: 30 * 60 * 1000
};

/**
 * Which field of the run record counts each bucket, by the enum's `code` -
 * a code is a contract, an int an implementation detail.
 */
const BUCKET_COUNT_KEYS = {
  Match: 'matchedCount',
  Mismatched: 'mismatchedCount',
  BankSideFinding: 'bankSideFindingCount',
  GlSideFinding: 'glSideFindingCount',
  Awaiting: 'awaitingCount'
};

/**
 * Line fields that duplicate others or are empty in most rows - declared, so
 * a user can reveal them from the table's settings panel, but hidden by
 * default. `amount` + `direction` restate Debit/Credit; `normalizedReference`
 * is the matcher's cleaned-up copy of Reference.
 */
const OPTIONAL_LINE_COLUMNS_BASE = [
  'amount',
  'normalizedReference',
  'bankChequeNumber'
];

/**
 * Bucket is a column only the Summary tab needs - its rows mix buckets. On a
 * bucket tab every row would read the tab's own name, so it is hidden there.
 */
const hiddenColumnsFor = (isSummaryTab) =>
  isSummaryTab
    ? OPTIONAL_LINE_COLUMNS_BASE
    : [...OPTIONAL_LINE_COLUMNS_BASE, 'bucketName'];

/** An empty cell, rather than "0.00", for a missing amount. */
const amountCell = ({ getValue }) => {
  const value = getValue();
  return value === null || value === undefined || value === ''
    ? ''
    : amountFormatter(value);
};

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
 * The GL entries a line was matched against - `glLines`, an ARRAY per line.
 * One voucher per line of the cell: number, date and amount, with the
 * voucher's narration on hover (a text attribute, never markup).
 */
const GlEntriesCell = ({ row }) => {
  const glLines = Array.isArray(row?.original?.glLines)
    ? row.original.glLines
    : [];
  if (!glLines.length) return '';

  return (
    <div className="d-flex flex-column gap-1">
      {glLines.map((gl, index) => (
        <span key={gl?.id ?? index} title={gl?.genParticular ?? ''}>
          <span className="fw-semibold">{gl?.transNo || '-'}</span>
          {gl?.transDate ? ` · ${dateFormatter(gl.transDate)}` : ''}
          {gl?.drCrAmount != null && gl?.drCrAmount !== ''
            ? ` · ${amountFormatter(gl.drCrAmount)}`
            : ''}
        </span>
      ))}
    </div>
  );
};

/**
 * A bank run's lines, one tab per `BankReconciliationEnum/Buckets` member,
 * then a hardcoded Summary tab with all of them (see SUMMARY_TAB). Every tab
 * is the same `BankReconciliationRun/Lines` table; only `bucket` differs.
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

  const tabs = useMemo(() => {
    const buckets = (
      Array.isArray(bucketsResponse?.data) ? bucketsResponse.data : []
    )
      .filter((item) => item?.value != null)
      .map((item) => ({
        key: String(item.value),
        bucket: item.value,
        label: item?.name ?? item?.code ?? String(item.value),
        // `undefined` (no badge) when the run has no count for this bucket -
        // a missing figure must not read as 0.
        count: run?.[BUCKET_COUNT_KEYS[item?.code]]
      }));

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

    return [
      ...buckets,
      { key: SUMMARY_TAB, bucket: null, label: 'Summary', count: total }
    ];
  }, [bucketsResponse, run]);

  /** Bucket value -> name, for the Summary tab's Bucket column. */
  const bucketNames = useMemo(
    () =>
      new Map(
        tabs
          .filter((tab) => tab.bucket != null)
          .map((tab) => [String(tab.bucket), tab.label])
      ),
    [tabs]
  );

  const [activeTab, setActiveTab] = useState(null);
  const [page, setPage] = useState(DEFAULT_PAGE);
  const [size, setSize] = useState(DEFAULT_SIZE);

  // Settle on the first tab once the bucket list arrives - and back onto it if
  // the active tab ever stops being one of the tabs.
  useEffect(() => {
    if (!tabs.length) return;
    if (tabs.some((tab) => tab.key === activeTab)) return;
    setActiveTab(tabs[0].key);
    setPage(DEFAULT_PAGE);
  }, [tabs, activeTab]);

  const activeBucket = tabs.find((tab) => tab.key === activeTab)?.bucket;
  const isSummaryTab = activeTab === SUMMARY_TAB;

  /**
   * Everything in the URL with `null` params, so the query KEY is the URL and
   * each run/bucket/page is its own cache entry. The Summary tab simply omits
   * `bucket`, which returns every bucket's lines (verified: 101 = 3+3+94+1).
   */
  const bucketParam = activeBucket != null ? `&bucket=${activeBucket}` : '';

  const { data, isFetching } = useGET(
    `${API.BANK_RECON_RUN_LINES}?runId=${runId}${bucketParam}&pageNumber=${page}&pageSize=${size}`,
    null,
    Boolean(runId) && Boolean(activeTab),
    LINES_QUERY_OPTIONS
  );

  const lines = data?.data ?? null;

  const { directionNames, matchOriginNames, mismatchReasonNames, actionNames } =
    useBankLineEnums(Boolean(runId));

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

    return (lines?.data ?? []).map((line) => ({
      ...line,
      bucketName: name(bucketNames, line?.bucket),
      directionName: name(directionNames, line?.direction),
      matchOriginName: name(matchOriginNames, line?.matchOrigin),
      mismatchReasonName: name(mismatchReasonNames, line?.mismatchReason),
      resolvedActionName: name(actionNames, line?.resolvedAction),
      // Searchable text for the GL column - its cell renders the list.
      glEntriesText: (Array.isArray(line?.glLines) ? line.glLines : [])
        .map((gl) => gl?.transNo)
        .filter(Boolean)
        .join(', ')
    }));
  }, [
    lines,
    bucketNames,
    directionNames,
    matchOriginNames,
    mismatchReasonNames,
    actionNames
  ]);

  const columns = useMemo(
    () => [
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
      enumColumn('Bucket', 'bucketName'),
      {
        header: 'Date',
        accessorKey: 'bankTransactionDate',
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
        header: 'Normalized Reference',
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
      amountColumn('Running Balance', 'bankRunningBalance'),
      amountColumn('Amount', 'amount'),
      enumColumn('Direction', 'directionName'),
      enumColumn('Match Origin', 'matchOriginName'),
      enumColumn('Mismatch Reason', 'mismatchReasonName'),
      {
        header: 'GL Entries',
        accessorKey: 'glEntriesText',
        size: 300,
        cell: GlEntriesCell,
        filterFn: 'customFilter'
      },
      {
        header: 'Resolved',
        accessorKey: 'isResolved',
        cell: ({ getValue }) => (getValue() ? 'Yes' : 'No'),
        meta: { align: 'center' },
        enableColumnFilter: false
      },
      enumColumn('Resolved Action', 'resolvedActionName'),
      {
        header: 'Resolved At',
        accessorKey: 'resolvedDate',
        cell: ({ getValue }) => formatDateWithTime12H(getValue()) || '',
        enableColumnFilter: false
      },
      {
        header: 'Remark',
        accessorKey: 'remark',
        size: 220,
        filterFn: 'customFilter'
      }
    ],
    [page, size]
  );

  if (!tabs.length) return null;

  return (
    <div className="mt-4">
      <h5 className="mb-3">Reconciliation Lines</h5>

      <Nav
        variant="tabs"
        activeKey={activeTab ?? ''}
        onSelect={(key) => {
          if (!key || key === activeTab) return;
          setActiveTab(key);
          // A new bucket is a different result set, so page 1 - which is also
          // what makes revisiting a tab a cache hit.
          setPage(DEFAULT_PAGE);
        }}>
        {tabs.map((tab) => (
          <Nav.Item key={tab.key}>
            <Nav.Link eventKey={tab.key}>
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
        {activeTab && (
          <DataTable
            // Remounted per tab, so one tab's filters, sorting and column
            // visibility do not carry into the next.
            key={activeTab}
            columns={columns}
            data={rows}
            page={page}
            size={size}
            setPage={setPage}
            setSize={setSize}
            isLoading={isFetching}
            totalPages={lines?.totalPages}
            totalRecords={lines?.totalRecords}
            defaultHiddenColumns={hiddenColumnsFor(isSummaryTab)}
            isHeaderSticky={true}
          />
        )}
      </div>
    </div>
  );
};

export default BankRunBucketTabs;
