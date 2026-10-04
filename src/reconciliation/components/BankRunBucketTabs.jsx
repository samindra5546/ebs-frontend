// --- third-party packages ---
import { useEffect, useMemo, useState } from 'react';
import { Nav } from 'react-bootstrap';
import { MdVisibility } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useBankAccountOptions from '@reconciliation/hooks/use-bank-account-options.hook';
import useBankLineEnums from '@reconciliation/hooks/use-bank-line-enums.hook';
import useGET from '@reconciliation/hooks/use-get.hook';
import {
  toEnumNameMap,
  toEnumOptions
} from '@reconciliation/Utils/enumOptions';

// --- other modules ---
import DataTable from '@accounting/components/common/DataTable/DataTable';
import Loading from '@accounting/components/common/Loading';
import {
  dateFormatter,
  formatDateWithTime12H
} from '@accounting/utilities/acc_dateFormatter';
import amountFormatter from '@accounting/utils/other-text';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

const DEFAULT_PAGE = 1;
const DEFAULT_SIZE = 20;

/** The hardcoded last tab - not a bucket, so not a number. */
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
const OPTIONAL_LINE_COLUMNS = [
  'amount',
  'normalizedReference',
  'bankChequeNumber'
];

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
 * `BankReconciliationRun/Summary`'s headline figures (2026-10-04 responses).
 *
 * `matchRate` is a PERCENTAGE (0-100), not a fraction: the populated sample
 * had 1 matched of 122 lines and `matchRate: "0.82000"` - 1/122 = 0.82%.
 */
const SUMMARY_METRICS = [
  { key: 'bankAccountCount', label: 'Bank Accounts' },
  { key: 'totalLines', label: 'Total Lines' },
  { key: 'matchedLines', label: 'Matched Lines' },
  { key: 'matchRate', label: 'Match Rate', isPercent: true },
  { key: 'totalDifference', label: 'Total Difference', isAmount: true },
  { key: 'unbalancedCount', label: 'Unbalanced' },
  { key: 'unresolvedLineCount', label: 'Unresolved Lines' },
  { key: 'pendingApprovalCount', label: 'Pending Approval' },
  { key: 'openItemCount', label: 'Open Items' },
  { key: 'openItemTotal', label: 'Open Item Total', isAmount: true },
  { key: 'expiredChequeCount', label: 'Expired Cheques' }
];

const renderMetric = (value, { isAmount, isPercent } = {}) => {
  if (value === null || value === undefined || value === '') return '-';
  if (isPercent) return `${amountFormatter(value)}%`;
  if (isAmount) return amountFormatter(value);
  return typeof value === 'number' ? value.toLocaleString() : String(value);
};

/** "12 days · CHQ-0042 · marked 01 Oct 2026", or "None". */
const describeOldestOpenItem = (summary) => {
  const parts = [
    typeof summary?.oldestOpenItemDays === 'number'
      ? `${summary.oldestOpenItemDays.toLocaleString()} days`
      : '',
    summary?.oldestOpenItemReference ?? '',
    summary?.oldestOpenItemMarkedDate
      ? `marked ${dateFormatter(summary.oldestOpenItemMarkedDate)}`
      : ''
  ].filter(Boolean);

  return parts.length ? parts.join(' · ') : 'None';
};

/**
 * The `accounts` breakdown - one row per bank account, describing its LATEST
 * run (confirmed against a populated response, 2026-10-04). The row has the
 * account's id and number but no name, and `status` as a bare int, so both
 * are named into the rows - see `accountRows`.
 */
const ACCOUNT_COLUMNS = [
  {
    header: 'SL',
    accessorKey: 'sl',
    size: 50,
    cell: ({ row }) => row.index + 1,
    enableSorting: false,
    enableGlobalFilter: false,
    enableColumnFilter: false
  },
  {
    header: 'Bank Account',
    accessorKey: 'bankAccountLabel',
    size: 260,
    filterFn: 'customFilter'
  },
  { header: 'Bank Code', accessorKey: 'bankCode', filterFn: 'customFilter' },
  {
    header: 'Period From',
    accessorKey: 'periodFrom',
    cell: ({ getValue }) => dateFormatter(getValue()) || '',
    enableColumnFilter: false
  },
  {
    header: 'Period To',
    accessorKey: 'periodTo',
    cell: ({ getValue }) => dateFormatter(getValue()) || '',
    enableColumnFilter: false
  },
  { header: 'Status', accessorKey: 'statusName', filterFn: 'customFilter' },
  {
    header: 'Total Lines',
    accessorKey: 'totalLines',
    meta: { align: 'right' },
    enableColumnFilter: false
  },
  {
    header: 'Matched Lines',
    accessorKey: 'matchedLines',
    meta: { align: 'right' },
    enableColumnFilter: false
  },
  {
    header: 'Unresolved',
    accessorKey: 'unresolvedCount',
    meta: { align: 'right' },
    enableColumnFilter: false
  },
  amountColumn('Difference', 'difference'),
  {
    header: 'Balanced',
    accessorKey: 'isBalanced',
    // Same marker the Run History list uses for the same field.
    cell: ({ getValue }) => (getValue() ? '🟢 Yes' : '🔴 No'),
    meta: { align: 'center' },
    enableColumnFilter: false
  }
];

/**
 * The Summary tab. Fetched only while it is the active tab, and NOT held in
 * cache like the lines: it describes the live state of every account, so it
 * should be current each time it is opened.
 */
const BankReconSummaryPanel = () => {
  const navigate = useNavigate();

  const { data, isFetching, isError, error } = useGET(
    API.BANK_RECON_RUN_SUMMARY,
    null,
    true
  );

  const summary = data?.data ?? null;
  const accounts = useMemo(
    () => (Array.isArray(summary?.accounts) ? summary.accounts : []),
    [summary]
  );

  const { bankAccountOptions } = useBankAccountOptions(true);

  const { data: runStatusResponse } = useGET(
    API.BANK_RECON_ENUM_RUN_STATUSES,
    null,
    true,
    ENUM_QUERY_OPTIONS
  );

  /**
   * Account name and status name resolved INTO the rows, not in a column
   * `accessorFn` - TanStack caches accessor results until the data changes,
   * so a lookup landing after the summary would leave the fallback stuck. A
   * new array whenever either lookup arrives refreshes it. Fallbacks: the
   * account number, the raw status int.
   */
  const accountRows = useMemo(() => {
    const accountNames = new Map(
      bankAccountOptions.map((option) => [option.id, option.name])
    );
    const statusNames = toEnumNameMap(toEnumOptions(runStatusResponse));

    return accounts.map((account) => ({
      ...account,
      bankAccountLabel:
        accountNames.get(account?.bankAccountId) ??
        account?.bankAccountNo ??
        '',
      statusName:
        account?.status === null || account?.status === undefined
          ? ''
          : (statusNames.get(String(account.status)) ?? String(account.status))
    }));
  }, [accounts, bankAccountOptions, runStatusResponse]);

  /**
   * Each row describes its account's LATEST run and carries that run's id, so
   * it opens straight onto it. Absolute route: reconciliation routes mount at
   * `path: ''`. `isShow` is mandatory - DataTable renders nothing without it.
   */
  const accountActions = [
    {
      icon: <MdVisibility color="white" size={16} />,
      handler: (item) =>
        item?.latestRunId &&
        navigate(`/bank-run-history/${item.latestRunId}/details`),
      bgColor: 'btn-info',
      tooltip: 'View Latest Run',
      componentCode: AccountingComponentCode.View,
      // DataTable passes `isShow` the TanStack ROW, not the item (unlike
      // `handler`, which gets `row.original` - and unlike CommonTable, whose
      // isShow DOES get the item). Reading `row.latestRunId` hid every button.
      isShow: (row) => Boolean(row?.original?.latestRunId)
    }
  ];

  if (isFetching && !summary) return <Loading />;

  if (!summary) {
    return (
      <p className="text-danger m-0">
        {(isError && error?.message) || 'The summary could not be loaded.'}
      </p>
    );
  }

  return (
    <>
      {/* Said on screen because it is easy to misread: this endpoint takes no
          run id, so these figures are NOT this run's. */}
      <p className="text-muted fs-12 mb-3">
        Across all bank accounts - not limited to this run.
      </p>

      <div className="row g-2">
        {SUMMARY_METRICS.map((metric) => (
          <div className="col-6 col-md-4 col-xl-2" key={metric.key}>
            <div
              className="h-100 p-2 rounded"
              style={{ backgroundColor: 'var(--card-bg)' }}>
              <div className="text-muted fs-12">{metric.label}</div>
              <div className="fs-5 fw-bold">
                {renderMetric(summary?.[metric.key], metric)}
              </div>
            </div>
          </div>
        ))}
        <div className="col-12 col-md-8 col-xl-4">
          <div
            className="h-100 p-2 rounded"
            style={{ backgroundColor: 'var(--card-bg)' }}>
            <div className="text-muted fs-12">Oldest Open Item</div>
            <div className="fw-bold text-break">
              {describeOldestOpenItem(summary)}
            </div>
          </div>
        </div>
      </div>

      <h6 className="mt-4 mb-2">By Account</h6>
      <DataTable
        columns={ACCOUNT_COLUMNS}
        data={accountRows}
        actionIcons={accountActions}
        isActionSticky={true}
        // The whole breakdown arrives in one response - no pages to ask for.
        canPaginate={false}
        testId="bank-recon-summary-accounts"
      />
    </>
  );
};

/**
 * A bank run's lines, one tab per `BankReconciliationEnum/Buckets` member,
 * then a hardcoded Summary tab.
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

    return buckets.length
      ? [...buckets, { key: SUMMARY_TAB, label: 'Summary' }]
      : [];
  }, [bucketsResponse, run]);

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
  const isBucketTab = activeBucket != null;

  // Everything in the URL with `null` params, so the query KEY is the URL and
  // each run/bucket/page is its own cache entry.
  const { data, isFetching } = useGET(
    `${API.BANK_RECON_RUN_LINES}?runId=${runId}&bucket=${activeBucket}&pageNumber=${page}&pageSize=${size}`,
    null,
    Boolean(runId) && isBucketTab,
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
        {isBucketTab ? (
          <DataTable
            // Remounted per bucket, so one bucket's filters and sorting do
            // not carry into the next.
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
            defaultHiddenColumns={OPTIONAL_LINE_COLUMNS}
            isHeaderSticky={true}
          />
        ) : (
          activeTab === SUMMARY_TAB && <BankReconSummaryPanel />
        )}
      </div>
    </div>
  );
};

export default BankRunBucketTabs;
