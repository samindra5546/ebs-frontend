// --- third-party packages ---
import { useEffect, useMemo, useState } from 'react';
import { Nav } from 'react-bootstrap';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useGET from '@reconciliation/hooks/use-get.hook';
import useLineEnums from '@reconciliation/hooks/use-line-enums.hook';
import { buildBucketTabs } from '@reconciliation/Utils/reconciliationBuckets';

// --- other modules ---
import DataTable from '@accounting/components/common/DataTable/DataTable';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import amountFormatter from '@accounting/utils/other-text';

/**
 * A committed run's lines, one tab per bucket.
 *
 * Only reachable for a run that was actually stored - a dry run reports the
 * empty Guid, so there is no `ReconciliationRun/Get/{id}` to ask.
 */

const DEFAULT_PAGE = 1;
const DEFAULT_SIZE = 20;

/**
 * Tab switching must not re-fetch a bucket that has already been loaded.
 *
 * `staleTime: Infinity` is what does it: the query key carries the run id,
 * bucket, page and size, so returning to a visited tab resolves straight from
 * cache with NO network call. Without it React Query would serve the cached
 * rows and then immediately refetch in the background, which is the behaviour
 * this is meant to avoid.
 *
 * `cacheTime` is raised past the 5-minute default for the same reason - only
 * the active bucket's query is mounted, so every other tab is an INACTIVE
 * query and would otherwise be garbage-collected while the user reads one
 * tab. A committed run is immutable, so holding them costs nothing in
 * correctness.
 */
const LINES_QUERY_OPTIONS = {
  staleTime: Infinity,
  cacheTime: 30 * 60 * 1000
};

/**
 * Columns null in every sample so far. Declared but hidden rather than
 * omitted: they are on the contract, so a user can reveal them from the
 * table's settings panel once the backend populates them - no code change,
 * and no empty columns crowding the ones that carry data today.
 */
const OPTIONAL_LINE_COLUMNS = [
  'portalPnr',
  'portalPassengerName',
  'portalEventType',
  'resolvedByName',
  'resolutionRemarks'
];

/** An int rendered through its enum, falling back to the raw value. */
const enumCell = (names) => (value) =>
  value === null || value === undefined
    ? ''
    : (names.get(String(value)) ?? String(value));

const RunBucketTabs = ({ runId, runSummary }) => {
  /**
   * The tab set is backend-driven - this fetches it rather than taking it as a
   * prop so the whole bucket concern lives in one file. Cached for the session
   * like the other lookups; it is a fixed enum.
   */
  const { data: bucketsResponse } = useGET(
    API.ENUM_BUCKETS,
    null,
    Boolean(runId),
    { staleTime: Infinity, cacheTime: Infinity }
  );

  const tabs = useMemo(
    () => buildBucketTabs(bucketsResponse, runSummary),
    [bucketsResponse, runSummary]
  );

  const [activeBucket, setActiveBucket] = useState(null);
  const [page, setPage] = useState(DEFAULT_PAGE);
  const [size, setSize] = useState(DEFAULT_SIZE);

  /**
   * Settle on the first tab once the bucket list arrives, and only then - the
   * list is fetched, so it is empty on the first render.
   *
   * Guarded on `activeBucket` already being one of the current tabs rather
   * than on it merely being set, so a bucket that disappears from the enum
   * cannot leave the table querying a value no tab shows.
   */
  useEffect(() => {
    if (!tabs.length) return;
    if (tabs.some((tab) => tab.value === activeBucket)) return;
    setActiveBucket(tabs[0].value);
    setPage(DEFAULT_PAGE);
  }, [tabs, activeBucket]);

  const enabled = Boolean(runId && activeBucket != null);

  /**
   * Everything is in the URL, with `null` params, so the query KEY is the URL
   * - which is what makes each bucket/page its own cache entry.
   *
   * `bucket` is sent lowercase and once. The sample URL carried both `Bucket`
   * and `bucket`; ASP.NET Core binds query parameters case-insensitively, so
   * the duplicate was redundant rather than required.
   */
  const { data, isFetching } = useGET(
    `${API.RECONCILIATION_RUN_GET}/${runId}?bucket=${activeBucket}&pageNumber=${page}&pageSize=${size}`,
    null,
    enabled,
    LINES_QUERY_OPTIONS
  );

  const lines = data?.data?.lines ?? null;

  const {
    lineTypeNames,
    ticketStatusNames,
    matchTypeNames,
    missingTypeNames,
    portalEventTypeNames
  } = useLineEnums(enabled);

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
      { header: 'PNR', accessorKey: 'pnr', filterFn: 'customFilter' },
      {
        header: 'Ticket Number',
        accessorKey: 'ticketNumber',
        filterFn: 'customFilter'
      },
      {
        header: 'Passenger Name',
        accessorKey: 'passengerName',
        size: 200,
        filterFn: 'customFilter'
      },
      {
        header: 'Issue Date',
        accessorKey: 'issueDate',
        cell: ({ getValue }) => dateFormatter(getValue()) || '',
        enableColumnFilter: false
      },
      { header: 'Statement', accessorKey: 'statement' },
      {
        header: 'Line Type',
        accessorKey: 'lineType',
        cell: ({ getValue }) => enumCell(lineTypeNames)(getValue()),
        enableColumnFilter: false
      },
      {
        header: 'Ticket Status',
        accessorKey: 'ticketStatus',
        cell: ({ getValue }) => enumCell(ticketStatusNames)(getValue()),
        enableColumnFilter: false
      },
      // Amounts arrive as STRINGS ("10290.00000"); amountFormatter parseFloats
      // them. Left signed - a negative difference or loss IS the information.
      {
        header: 'Supplier Amount',
        accessorKey: 'supplierAmount',
        cell: ({ getValue }) => amountFormatter(getValue()),
        meta: { align: 'right' },
        enableColumnFilter: false
      },
      {
        header: 'In Portal',
        accessorKey: 'foundInPortal',
        cell: ({ getValue }) => (getValue() ? '🟢 Yes' : '🔴 No'),
        meta: { align: 'center' },
        enableColumnFilter: false
      },
      {
        header: 'Portal Ticket No',
        accessorKey: 'portalTicketNumber',
        enableColumnFilter: false
      },
      { header: 'Portal PNR', accessorKey: 'portalPnr' },
      {
        header: 'Portal Passenger',
        accessorKey: 'portalPassengerName',
        enableColumnFilter: false
      },
      {
        header: 'Portal Event',
        accessorKey: 'portalEventType',
        cell: ({ getValue }) => enumCell(portalEventTypeNames)(getValue()),
        enableColumnFilter: false
      },
      {
        header: 'Portal Supplier Amount',
        accessorKey: 'portalSupplierAmount',
        cell: ({ getValue }) => amountFormatter(getValue()),
        meta: { align: 'right' },
        enableColumnFilter: false
      },
      {
        header: 'Portal Selling Amount',
        accessorKey: 'portalSellingAmount',
        cell: ({ getValue }) => amountFormatter(getValue()),
        meta: { align: 'right' },
        enableColumnFilter: false
      },
      {
        header: 'Difference',
        accessorKey: 'difference',
        cell: ({ getValue }) => amountFormatter(getValue()),
        meta: { align: 'right' },
        enableColumnFilter: false
      },
      {
        header: 'Profit / Loss',
        accessorKey: 'profitLoss',
        cell: ({ getValue }) => amountFormatter(getValue()),
        meta: { align: 'right' },
        enableColumnFilter: false
      },
      {
        header: 'Match Type',
        accessorKey: 'matchType',
        cell: ({ getValue }) => enumCell(matchTypeNames)(getValue()),
        enableColumnFilter: false
      },
      {
        header: 'Missing Type',
        accessorKey: 'missingType',
        cell: ({ getValue }) => enumCell(missingTypeNames)(getValue()),
        enableColumnFilter: false
      },
      {
        header: 'Comment',
        accessorKey: 'comment',
        size: 260,
        filterFn: 'customFilter'
      },
      {
        header: 'Resolved',
        accessorKey: 'isResolved',
        cell: ({ getValue }) => (getValue() ? 'Yes' : 'No'),
        meta: { align: 'center' },
        enableColumnFilter: false
      },
      {
        header: 'Resolved By',
        accessorKey: 'resolvedByName',
        enableColumnFilter: false
      },
      {
        header: 'Resolution Remarks',
        accessorKey: 'resolutionRemarks',
        enableColumnFilter: false
      },
      {
        header: 'Confirmed',
        accessorKey: 'isConfirmed',
        cell: ({ getValue }) => (getValue() ? 'Yes' : 'No'),
        meta: { align: 'center' },
        enableColumnFilter: false
      }
    ],
    [
      page,
      size,
      lineTypeNames,
      ticketStatusNames,
      matchTypeNames,
      missingTypeNames,
      portalEventTypeNames
    ]
  );

  if (!tabs.length) return null;

  return (
    <div className="mt-4">
      <h5 className="mb-3">Reconciliation Report Summary</h5>

      <Nav
        variant="tabs"
        activeKey={String(activeBucket ?? '')}
        onSelect={(key) => {
          // Nav hands back a STRING; the bucket is an int in both the enum and
          // the query, so it is converted back rather than compared loosely.
          const next = Number(key);
          if (Number.isNaN(next) || next === activeBucket) return;
          setActiveBucket(next);
          // A new bucket is a different result set, so page 1. Revisiting a
          // tab therefore always asks for page 1, which is already cached.
          setPage(DEFAULT_PAGE);
        }}>
        {tabs.map((tab) => (
          <Nav.Item key={tab.value}>
            <Nav.Link eventKey={String(tab.value)}>
              {tab.label}
              {/* Count omitted, not shown as 0, when the run reports none for
                  this bucket - see BUCKET_COUNT_KEYS. */}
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
        <DataTable
          columns={columns}
          data={lines?.data ?? []}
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
      </div>
    </div>
  );
};

export default RunBucketTabs;
