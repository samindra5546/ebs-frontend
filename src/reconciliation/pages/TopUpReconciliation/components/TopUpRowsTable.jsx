// --- third-party packages ---
import { useEffect, useMemo, useState } from 'react';
import Swal from 'sweetalert2';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import BankLinesPager from '@reconciliation/components/BankLinesPager';
import useGET from '@reconciliation/hooks/use-get.hook';
import usePost from '@reconciliation/hooks/use-post.hook';
import useViewportFitHeight from '@reconciliation/hooks/use-viewport-fit-height.hook';

// --- other modules ---
import Loading from '@accounting/components/common/Loading';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import { useDebounce } from '@/shared/hooks/useDebounce';

// --- local ---
import useTopUpEnum from '../hooks/use-top-up-enum.hook';
import {
  BUCKET,
  LINES_PAGE_SIZE,
  LINES_QUERY_OPTIONS,
  failureDetailsOf,
  itemsOf,
  pageOf
} from '../utils/topUpRun';
import TopUpDecisionModal, {
  holdDecision,
  holdRowDecision,
  suspendDecision
} from './rows/TopUpDecisionModal';
import TopUpPairedRow, {
  DIVIDER_STYLE,
  toPairedItem
} from './rows/TopUpPairedRow';
import TopUpRowActions from './rows/TopUpRowActions';
import TopUpRowsToolbar from './rows/TopUpRowsToolbar';
import TopUpMatchModal from './TopUpMatchModal';

const SEARCH_DEBOUNCE_MS = 500;
const TOPUP_COLUMN_COUNT = 6;
const BANK_COLUMN_COUNT = 6;
const TRAILING_COLUMN_COUNT = 2;
const SELECT_BUCKETS = [BUCKET.BANK_FINDING, BUCKET.TOPUP_FINDING];

const TABLE_STYLE = {
  '--bs-table-bg': 'transparent',
  color: 'var(--table-body-text)'
};
const SCROLL_BOX_STYLE = {
  border: '1px solid var(--border-color)',
  overflow: 'auto'
};
const HEAD_STYLE = { position: 'sticky', top: 0, zIndex: 2 };
const HEAD_CELL_STYLE = {
  backgroundColor: 'color-mix(in srgb, var(--secondary) 16%, var(--card-bg))',
  border: 0,
  color: 'var(--text-main)',
  fontWeight: 600,
  whiteSpace: 'nowrap',
  verticalAlign: 'bottom',
  boxShadow:
    'inset 0 -2px 0 color-mix(in srgb, var(--text-main) 40%, var(--card-bg))'
};
const TEXT_ALIGN = { start: 'left', center: 'center', end: 'right' };

const Th = ({ children, align = 'start', style, ...props }) => (
  <th
    style={{ ...HEAD_CELL_STYLE, textAlign: TEXT_ALIGN[align], ...style }}
    {...props}>
    {children}
  </th>
);

const MessageRow = ({ columnCount, children }) => (
  <tr>
    <td colSpan={columnCount} className="text-center text-muted py-4">
      {children}
    </td>
  </tr>
);

const TopUpRowsTable = ({
  runId,
  bucket,
  bucketLabel,
  canResolve,
  onChanged
}) => {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(LINES_PAGE_SIZE);
  const [searchInput, setSearchInput] = useState('');
  const search = useDebounce(searchInput.trim(), SEARCH_DEBOUNCE_MS);
  const [selected, setSelected] = useState(() => new Map());
  const [matching, setMatching] = useState(null);
  const [decision, setDecision] = useState(null);

  useEffect(() => setPage(1), [search]);
  useEffect(() => setSelected(new Map()), [page, size, search]);

  const [scrollBoxHeight, pagerRef] = useViewportFitHeight();
  const { names: originNames } = useTopUpEnum('MatchOrigins');
  const { names: voucherTypeNames } = useTopUpEnum('VoucherTypes');

  const searchParam = search ? `&search=${encodeURIComponent(search)}` : '';
  const bucketParam = bucket ? `&bucket=${bucket}` : '';
  const { data, isFetching } = useGET(
    `${API.TOPUP_RUN_ROWS}?runId=${runId}${bucketParam}${searchParam}&pageNumber=${page}&pageSize=${size}`,
    null,
    Boolean(runId),
    LINES_QUERY_OPTIONS
  );
  const pageData = pageOf(data);
  const rows = itemsOf(data);

  const items = useMemo(
    () =>
      rows.map((row, index) =>
        toPairedItem(row, (page - 1) * size + index + 1, originNames)
      ),
    [rows, page, size, originNames]
  );

  const isSelectable = canResolve && SELECT_BUCKETS.includes(bucket);
  const showActions = canResolve && Boolean(bucket);
  const columnCount =
    1 +
    (isSelectable ? 1 : 0) +
    TOPUP_COLUMN_COUNT +
    BANK_COLUMN_COUNT +
    TRAILING_COLUMN_COUNT +
    (showActions ? 1 : 0);

  const handleChanged = () => {
    setSelected(new Map());
    onChanged?.();
  };

  const { mutate: undo, isLoading: undoing } = usePost(
    API.TOPUP_RUN_UNDO,
    (message) => {
      notifySuccess(message || 'Decision undone');
      handleChanged();
    },
    (error) =>
      notifyError(
        failureDetailsOf(error?.response?.data).message ||
          'The decision could not be undone.'
      )
  );

  const handleUndo = async (row) => {
    const { isConfirmed } = await Swal.fire({
      title: 'Undo this decision?',
      text: 'The lines go back to where the automatic matching puts them.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, undo it',
      cancelButtonText: 'Cancel'
    });
    if (isConfirmed) undo({ runId, matchId: row.id });
  };

  const toggleRow = (row, checked) =>
    setSelected((previous) => {
      const next = new Map(previous);
      if (checked) next.set(String(row.id), row);
      else next.delete(String(row.id));
      return next;
    });

  const selectableItems = items.filter((item) => !item.isManual);
  const allSelected =
    selectableItems.length > 0 &&
    selectableItems.every((item) => selected.has(String(item.row.id)));
  const toggleAll = (checked) =>
    setSelected(
      checked
        ? new Map(
            selectableItems.map((item) => [String(item.row.id), item.row])
          )
        : new Map()
    );
  const selectedRows = [...selected.values()];

  const renderBody = () => {
    if (isFetching && !pageData)
      return (
        <tr>
          <td colSpan={columnCount}>
            <Loading />
          </td>
        </tr>
      );
    if (!items.length)
      return (
        <MessageRow columnCount={columnCount}>
          {search ? 'No rows match this search.' : 'No rows in this tab.'}
        </MessageRow>
      );
    return items.map((item) => (
      <TopUpPairedRow
        key={item.row?.id ?? item.serial}
        item={item}
        columnCount={columnCount}
        bucketLabel={bucketLabel}
        voucherTypeNames={voucherTypeNames}
        isSelectable={isSelectable}
        isSelected={selected.has(String(item.row?.id))}
        onToggle={toggleRow}
        actions={
          showActions ? (
            <TopUpRowActions
              item={item}
              bucket={bucket}
              undoing={undoing}
              onUndo={handleUndo}
              onMatch={(row) =>
                setMatching({
                  row,
                  startTab: bucket === BUCKET.TOPUP_FINDING ? 'bank' : 'topup'
                })
              }
              onHoldRow={(row) => setDecision(holdRowDecision(row))}
              onSuspend={(row) => setDecision(suspendDecision([row]))}
              onHold={(row) => setDecision(holdDecision([row]))}
            />
          ) : undefined
        }
      />
    ));
  };

  return (
    <div data-testid="topup-rows">
      <TopUpRowsToolbar
        search={searchInput}
        onSearch={setSearchInput}
        bucket={bucket}
        selectedCount={isSelectable ? selectedRows.length : 0}
        onSuspendSelected={() => setDecision(suspendDecision(selectedRows))}
        onHoldSelected={() => setDecision(holdDecision(selectedRows))}
        onClearSelection={() => setSelected(new Map())}
      />

      <div
        className="rounded"
        style={{ ...SCROLL_BOX_STYLE, maxHeight: scrollBoxHeight }}>
        <table className="table table-sm mb-0" style={TABLE_STYLE}>
          <thead style={HEAD_STYLE}>
            <tr>
              <Th rowSpan={2}>SL</Th>
              {isSelectable && (
                <Th rowSpan={2}>
                  <input
                    type="checkbox"
                    className="form-check-input"
                    aria-label="Select all rows"
                    checked={allSelected}
                    onChange={(event) => toggleAll(event.target.checked)}
                    data-testid="topup-rows-select-all"
                  />
                </Th>
              )}
              <Th align="center" colSpan={TOPUP_COLUMN_COUNT}>
                Top-up List
              </Th>
              <Th
                align="center"
                colSpan={BANK_COLUMN_COUNT}
                style={DIVIDER_STYLE}>
                Statement
              </Th>
              <Th align="end" rowSpan={2} style={DIVIDER_STYLE}>
                Difference
              </Th>
              <Th align="center" rowSpan={2}>
                Status
              </Th>
              {showActions && (
                <Th align="center" rowSpan={2}>
                  Action
                </Th>
              )}
            </tr>
            <tr>
              <Th>Agent</Th>
              <Th>Admin / Deposit Ref.</Th>
              <Th>Created On</Th>
              <Th align="end">Requested</Th>
              <Th align="end">Charge</Th>
              <Th align="end">Top-up Amount</Th>
              <Th style={DIVIDER_STYLE}>Bank / MFS</Th>
              <Th>Date</Th>
              <Th>Reference</Th>
              <Th>Description</Th>
              <Th align="end">Deposit</Th>
              <Th align="end">Charge</Th>
            </tr>
          </thead>
          <tbody>{renderBody()}</tbody>
        </table>
      </div>

      <div ref={pagerRef} style={{ display: 'flow-root' }}>
        <BankLinesPager
          page={page}
          setPage={setPage}
          size={size}
          setSize={setSize}
          totalRecords={pageData?.totalRecords}
          totalPages={pageData?.totalPages}
        />
      </div>

      {matching && (
        <TopUpMatchModal
          runId={runId}
          row={matching.row}
          startTab={matching.startTab}
          onClose={() => setMatching(null)}
          onDone={handleChanged}
        />
      )}

      <TopUpDecisionModal
        runId={runId}
        decision={decision}
        onClose={() => setDecision(null)}
        onDone={handleChanged}
      />
    </div>
  );
};

export default TopUpRowsTable;
