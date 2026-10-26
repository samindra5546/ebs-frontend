// --- third-party packages ---
import { useMemo, useState } from 'react';
// Only the Open / Closed / All toggle used these - commented out with it
// 2026-10-25 (user).
// import { Button, ButtonGroup } from 'react-bootstrap';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useGET from '@reconciliation/hooks/use-get.hook';
import useViewportFitHeight from '@reconciliation/hooks/use-viewport-fit-height.hook';
import {
  CARRIED_ITEMS_QUERY_OPTIONS,
  ENUM_QUERY_OPTIONS,
  LINES_PAGE_SIZE,
  LINES_PAGE_SIZES,
  carriedItemsTabUrl
} from '@reconciliation/Utils/bankReconLines';
import {
  toEnumNameMap,
  toEnumOptions
} from '@reconciliation/Utils/enumOptions';

// --- other modules ---
import DataTable from '@accounting/components/common/DataTable/DataTable';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import amountFormatter from '@accounting/utils/other-text';

const DEFAULT_PAGE = 1;

/*
 * Fresh on every visit (user, 2026-10-12): a resolve on another tab - e.g.
 * Mark as Open Item on Findings - GL Side - changes these rows, and the tab
 * is remounted each time it is opened, so `'always'` refetches on landing.
 * Replaced 2026-10-26 by the shared CARRIED_ITEMS_QUERY_OPTIONS in
 * Utils/bankReconLines.js: with the badge on the same request, 'always' made
 * opening the tab fetch again what the badge had just fetched. A resolve
 * still refreshes the rows - useRefreshRun invalidates them.
 *
 * const CARRIED_ITEMS_QUERY_OPTIONS = { staleTime: 0, refetchOnMount: 'always' };
 */

/** Which items to list - `isClosed` on the request. */
const STATUS_FILTERS = [
  { key: 'open', label: 'Open', param: '&isClosed=false' },
  { key: 'closed', label: 'Closed', param: '&isClosed=true' },
  { key: 'all', label: 'All', param: '' }
];

/**
 * All - open and closed together (user, 2026-10-25), now that the toggle is
 * commented out. It was Open until then.
 */
const DEFAULT_STATUS = 'all';

/** Mostly empty - offered from the table's settings, not shown. */
const OPTIONAL_COLUMNS = ['chequeNo', 'chequeExpireDate', 'closedDate'];

/**
 * How long an open item has waited, by `ageInDays` (user, 2026-10-12: "5
 * yellow, 15 red, 25 dark red"). Bands from the top down; under 5 days is
 * plain. Text colours chosen for contrast: the theme's `--danger` is too
 * light for white text, so the red band uses dark text and the darkened red
 * takes white.
 */
const AGE_BANDS = [
  {
    from: 25,
    label: '25+ days',
    style: {
      backgroundColor: 'color-mix(in srgb, var(--danger) 55%, #000)',
      color: '#ffffff'
    }
  },
  {
    from: 15,
    label: '15-24 days',
    style: { backgroundColor: 'var(--danger)', color: '#212529' }
  },
  {
    from: 5,
    label: '5-14 days',
    style: { backgroundColor: 'var(--warning)', color: '#212529' }
  },
  {
    from: 0,
    label: 'Under 5 days',
    style: {
      backgroundColor: 'var(--table-row-muted-bg)',
      color: 'var(--text-main)',
      border: '1px solid var(--border-color)'
    }
  }
];

const PILL_STYLE = {
  display: 'inline-block',
  minWidth: '2.75rem',
  padding: '0.1rem 0.5rem',
  borderRadius: '1rem',
  fontWeight: 600,
  textAlign: 'center'
};

const ageBandFor = (days) =>
  AGE_BANDS.find((band) => days >= band.from) ??
  AGE_BANDS[AGE_BANDS.length - 1];

/**
 * The age pill. A closed item's age is history, not urgency, so it is shown
 * plain. Module-level so the cell keeps its identity across renders.
 */
const AgeCell = ({ row }) => {
  const days = row?.original?.ageInDays;
  if (typeof days !== 'number') return '';
  if (row?.original?.isClosed) {
    return <span className="text-muted">{days}</span>;
  }
  return (
    <span
      style={{ ...PILL_STYLE, ...ageBandFor(days).style }}
      title={`${days} day${days === 1 ? '' : 's'} since it was carried`}
      data-testid="bank-carried-age">
      {days}
    </span>
  );
};

/*
 * What each colour means - one line above the table. Commented out 2026-10-25
 * (user), with the rest of the header above the table.
 *
 * const AgeLegend = () => (
 *   <div className="d-flex flex-wrap align-items-center gap-2 fs-12">
 *     <span className="text-muted">Age:</span>
 *     {[...AGE_BANDS].reverse().map((band) => (
 *       <span key={band.label} style={{ ...PILL_STYLE, ...band.style }}>
 *         {band.label}
 *       </span>
 *     ))}
 *   </div>
 * );
 */

const dateRange = (from, to) =>
  [from, to]
    .map((value) => dateFormatter(value))
    .filter(Boolean)
    .join(' to ');

/**
 * Carried Items - the hardcoded tab after the bucket tabs (user, 2026-10-12).
 *
 * `BankReconciliationRun/CarriedItems?bankAccountId=…` - the items carried
 * between periods for the run's BANK ACCOUNT, not only this run's: a bank-side
 * line marked Awaiting GL Entry, a GL-side line marked as an open item, and
 * the GL entries the statement has not shown yet (created when a run
 * classifies them). Marking a line on another tab changes its row here, and
 * the tab refetches every time it is opened.
 *
 * `ageInDays` is what matters most - how long the item has waited - so it is
 * a coloured pill (AGE_BANDS). Items from this run say so in the Origin
 * column. All items by default (Open until 2026-10-25); Open / Closed on the
 * toggle, which is commented out for now.
 *
 * `bankAccountId` stays in the URL (not the params) so useRefreshRun, which
 * matches the URL key, refreshes this list after a resolve as well.
 */
const BankCarriedItems = ({ run, runId }) => {
  const bankAccountId = run?.bankAccountId ?? null;

  // `setStatus` went with the Open / Closed / All toggle, commented out
  // 2026-10-25 (user), so the tab stays on DEFAULT_STATUS. Restore with it:
  // const [status, setStatus] = useState(DEFAULT_STATUS);
  const [status] = useState(DEFAULT_STATUS);
  const [page, setPage] = useState(DEFAULT_PAGE);
  const [size, setSize] = useState(LINES_PAGE_SIZE);

  /** Fills the window like the other line tabs (user, 2026-10-25). */
  const [tableHeight, paginationRef] = useViewportFitHeight();

  const statusParam =
    STATUS_FILTERS.find((filter) => filter.key === status)?.param ?? '';

  const { data, isFetching, isError } = useGET(
    // Shared with the tab's badge - see carriedItemsTabUrl.
    carriedItemsTabUrl({ bankAccountId, runId, page, size, statusParam }),
    null,
    Boolean(bankAccountId) && Boolean(runId),
    CARRIED_ITEMS_QUERY_OPTIONS
  );

  const items = data?.data ?? null;

  const { data: sidesResponse } = useGET(
    API.BANK_RECON_ENUM_CARRIED_ITEM_SIDES,
    null,
    Boolean(bankAccountId),
    ENUM_QUERY_OPTIONS
  );
  const { data: typesResponse } = useGET(
    API.BANK_RECON_ENUM_CARRIED_ITEM_TYPES,
    null,
    Boolean(bankAccountId),
    ENUM_QUERY_OPTIONS
  );
  // Same request (and cache entry) as useBankLineEnums' directions.
  const { data: directionsResponse } = useGET(
    API.BANK_RECON_ENUM_DIRECTIONS,
    null,
    Boolean(bankAccountId),
    ENUM_QUERY_OPTIONS
  );

  /**
   * Labels resolved INTO the rows, not in accessorFns - TanStack caches
   * accessor values per row, so a lookup landing after the list would leave
   * the raw int on screen (and search would match the int).
   */
  const rows = useMemo(() => {
    const sideNames = toEnumNameMap(toEnumOptions(sidesResponse));
    const typeNames = toEnumNameMap(toEnumOptions(typesResponse));
    const directionNames = toEnumNameMap(toEnumOptions(directionsResponse));
    const name = (names, value) =>
      value === null || value === undefined
        ? ''
        : (names.get(String(value)) ?? String(value));

    return (items?.data ?? []).map((item) => ({
      ...item,
      sideName: name(sideNames, item?.side),
      itemTypeName: name(typeNames, item?.itemType),
      directionName: name(directionNames, item?.direction),
      originLabel: [
        dateRange(item?.originPeriodFrom, item?.originPeriodTo),
        runId && String(item?.originRunId) === String(runId) ? '(this run)' : ''
      ]
        .filter(Boolean)
        .join(' '),
      statusName: item?.isClosed ? 'Closed' : 'Open'
    }));
  }, [items, sidesResponse, typesResponse, directionsResponse, runId]);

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
        header: 'Reference',
        accessorKey: 'normalizedReference',
        size: 240,
        filterFn: 'customFilter'
      },
      // {
      //   header: 'Side',
      //   accessorKey: 'sideName',
      //   size: 170,
      //   filterFn: 'customFilter'
      // },
      // {
      //   header: 'Type',
      //   accessorKey: 'itemTypeName',
      //   filterFn: 'customFilter'
      // },
      {
        header: 'Amount',
        accessorKey: 'amount',
        cell: ({ getValue }) => amountFormatter(getValue()),
        meta: { align: 'right' },
        enableColumnFilter: false
      },
      {
        header: 'Direction',
        accessorKey: 'directionName',
        filterFn: 'customFilter'
      },
      {
        header: 'Age (Days)',
        accessorKey: 'ageInDays',
        cell: AgeCell,
        size: 110,
        meta: { align: 'center' },
        enableColumnFilter: false
      },
      {
        header: 'Voucher Date',
        accessorKey: 'markedDate',
        cell: ({ getValue }) => dateFormatter(getValue()) || '',
        enableColumnFilter: false
      },
      // {
      //   header: 'Origin Period',
      //   accessorKey: 'originLabel',
      //   size: 230,
      //   enableColumnFilter: false
      // },
      // {
      //   header: 'Status',
      //   accessorKey: 'statusName',
      //   enableColumnFilter: false
      // },
      {
        header: 'Cheque No.',
        accessorKey: 'chequeNo',
        filterFn: 'customFilter'
      },
      {
        header: 'Cheque Expiry',
        accessorKey: 'chequeExpireDate',
        cell: ({ row, getValue }) => {
          const date = dateFormatter(getValue()) || '';
          return row?.original?.isChequeExpired && date
            ? `${date} (expired)`
            : date;
        },
        enableColumnFilter: false
      },
      {
        header: 'Closed On',
        accessorKey: 'closedDate',
        cell: ({ getValue }) => dateFormatter(getValue()) || '',
        enableColumnFilter: false
      }
      // {
      //   header: 'Remark',
      //   accessorKey: 'remark',
      //   size: 220,
      //   filterFn: 'customFilter'
      // }
    ],
    [page, size]
  );

  if (!bankAccountId) {
    return (
      <p className="fs-12 text-muted mb-0">
        This run has no bank account, so its carried items cannot be listed.
      </p>
    );
  }

  return (
    <>
      {/* The description, the Open / Closed / All toggle and the Age legend
          are commented out 2026-10-25 (user). The tab shows all items. */}
      {/* <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
        <span className="fs-12 text-muted">
          Items carried between periods for this bank account - not only this
          run&apos;s. Marking a line on another tab updates it here. Age is how
          many days the item has waited.
        </span>
        <ButtonGroup size="sm" aria-label="Show carried items">
          {STATUS_FILTERS.map((filter) => (
            <Button
              key={filter.key}
              type="button"
              variant={status === filter.key ? 'primary' : 'outline-primary'}
              aria-pressed={status === filter.key}
              onClick={() => {
                setStatus(filter.key);
                setPage(DEFAULT_PAGE);
              }}
              data-testid={`bank-carried-filter-${filter.key}`}>
              {filter.label}
            </Button>
          ))}
        </ButtonGroup>
      </div>

      <div className="mb-2">
        <AgeLegend />
      </div> */}

      {isError && (
        <p className="fs-12 fw-semibold text-danger mb-2">
          The carried items could not be loaded.
        </p>
      )}

      <DataTable
        // Remounted per filter, so its sorting and search start fresh.
        key={status}
        columns={columns}
        data={rows}
        page={page}
        size={size}
        setPage={setPage}
        setSize={setSize}
        isLoading={isFetching}
        totalPages={items?.totalPages}
        totalRecords={items?.totalRecords}
        pageSizeOptions={LINES_PAGE_SIZES}
        maxHeight={tableHeight}
        paginationRef={paginationRef}
        defaultHiddenColumns={OPTIONAL_COLUMNS}
        isHeaderSticky={true}
      />
    </>
  );
};

export default BankCarriedItems;
