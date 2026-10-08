// --- third-party packages ---
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import { Button } from 'react-bootstrap';

/**
 * Checkbox selection for the Findings - Bank Side table, so several lines can
 * go to CreateVouchers in one request (user, 2026-10-08).
 *
 * The selection reaches the checkbox cells through CONTEXT, not through the
 * column definitions. A column's `cell` / `header` is rendered as a component,
 * so rebuilding the columns on every tick would give React a NEW component
 * type each time and remount every checkbox - dropping keyboard focus the
 * moment Space toggled one. These components are module-level, so their
 * identity never changes.
 */
const FindingSelectionContext = createContext(null);

export const FindingSelectionProvider = FindingSelectionContext.Provider;

/**
 * The selection, as a Map of line id -> the line itself (kept so the modal
 * can list lines picked on another page). It survives paging, so lines can be
 * gathered from several pages; the caller clears it on a tab change.
 *
 * @param rows the table's current rows - a line that comes back resolved
 *             (e.g. after a refetch) is dropped from the selection.
 */
export const useFindingSelection = (rows) => {
  const [selected, setSelected] = useState(() => new Map());

  const toggleLines = useCallback((lines, checked) => {
    setSelected((previous) => {
      const next = new Map(previous);
      lines.forEach((line) => {
        if (checked) next.set(line.id, line);
        else next.delete(line.id);
      });
      return next;
    });
  }, []);

  const removeLines = useCallback((ids = []) => {
    setSelected((previous) => {
      if (!ids.some((id) => previous.has(id))) return previous;
      const next = new Map(previous);
      ids.forEach((id) => next.delete(id));
      return next;
    });
  }, []);

  const clear = useCallback(() => setSelected(new Map()), []);

  useEffect(() => {
    const resolvedIds = (rows ?? [])
      .filter((row) => row?.isResolved)
      .map((row) => row.id);
    if (resolvedIds.length) removeLines(resolvedIds);
  }, [rows, removeLines]);

  return useMemo(
    () => ({ selected, toggleLines, removeLines, clear }),
    [selected, toggleLines, removeLines, clear]
  );
};

/** Only an open line can be resolved, so only an open line is selectable. */
const isSelectable = (line) => Boolean(line?.id) && !line?.isResolved;

const FindingSelectCell = ({ row }) => {
  const selection = useContext(FindingSelectionContext);
  const line = row?.original;
  if (!selection || !isSelectable(line)) return null;

  return (
    <input
      type="checkbox"
      className="form-check-input m-0"
      checked={selection.selected.has(line.id)}
      onChange={(event) => selection.toggleLines([line], event.target.checked)}
      aria-label={`Select row ${line?.rowOrder ?? ''}`.trim()}
      data-testid="bank-finding-select"
    />
  );
};

/**
 * Selects every open line the table is SHOWING - this page, after the
 * table's own search - not the whole bucket. Indeterminate while only some
 * of them are selected.
 */
const FindingSelectHeader = ({ table }) => {
  const selection = useContext(FindingSelectionContext);
  const ref = useRef(null);

  const lines = (table?.getRowModel()?.rows ?? [])
    .map((row) => row?.original)
    .filter(isSelectable);
  const selectedCount = selection
    ? lines.filter((line) => selection.selected.has(line.id)).length
    : 0;
  const allSelected = lines.length > 0 && selectedCount === lines.length;

  useEffect(() => {
    if (ref.current) {
      ref.current.indeterminate = selectedCount > 0 && !allSelected;
    }
  });

  if (!selection) return null;

  return (
    <input
      ref={ref}
      type="checkbox"
      className="form-check-input m-0"
      checked={allSelected}
      disabled={!lines.length}
      onChange={(event) => selection.toggleLines(lines, event.target.checked)}
      aria-label="Select every open line shown"
      data-testid="bank-finding-select-all"
    />
  );
};

/** The checkbox column, prepended to the bank-side table. */
export const FINDING_SELECT_COLUMN = {
  id: 'select',
  header: FindingSelectHeader,
  cell: FindingSelectCell,
  size: 44,
  enableSorting: false,
  enableGlobalFilter: false,
  enableColumnFilter: false,
  enableHiding: false,
  enableResizing: false,
  meta: { align: 'center', hideInToggler: true }
};

/**
 * What the bank-side tab offers, and the bulk action: "N selected", Clear,
 * and Create Vouchers for the selection.
 */
export const FindingSelectionBar = ({ onCreateVouchers }) => {
  const selection = useContext(FindingSelectionContext);
  const count = selection?.selected.size ?? 0;

  return (
    <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
      <span className="fs-12 text-muted">
        Statement lines with no GL entry. Create a voucher for one line from its
        row, tick several to create them together, or mark a line as awaiting
        its GL entry.
      </span>
      <div className="d-flex align-items-center gap-2 ms-auto">
        {count > 0 && (
          <>
            <span
              className="fs-12 fw-semibold"
              data-testid="bank-finding-count">
              {count} selected
            </span>
            <Button
              type="button"
              size="sm"
              variant="link"
              className="p-0"
              onClick={selection.clear}>
              Clear
            </Button>
          </>
        )}
        <Button
          type="button"
          size="sm"
          variant="primary"
          disabled={!count}
          onClick={() => onCreateVouchers([...selection.selected.values()])}
          data-testid="bank-finding-create-vouchers">
          Create Vouchers{count ? ` (${count})` : ''}
        </Button>
      </div>
    </div>
  );
};
