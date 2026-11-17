// --- third-party packages ---
import React, {
  createContext,
  Fragment,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import {
  getExpandedRowModel,
  useReactTable,
  getCoreRowModel,
  flexRender,
  getSortedRowModel,
  getFilteredRowModel
  //   ColumnDef,
  //   ColumnResizeMode,
  //   ColumnResizeDirection,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import moment from 'moment';
import { Table as BTable } from 'react-bootstrap';
import {
  AiOutlineClose,
  AiOutlineFilter,
  AiOutlineSetting
} from 'react-icons/ai';
import {
  BsChevronDown,
  BsChevronRight,
  BsArrowDown,
  BsArrowUp,
  BsArrowDownUp
} from 'react-icons/bs';
import Select from 'react-select';

// --- @accounting module ---
import { useComponentCodeCheck } from '@accounting/hooks/useAccessPermission';
import { flattenColumnGroups } from '@accounting/utils/tableColumns';

// --- other modules ---
import { ThemeContext } from '@/context/ThemeContext';

// --- local ---
import TableNoDataFound from '../TableNoDataFound';
import TableLoaderSkeleton, {
  ActionButton,
  DebouncedInput,
  Filter,
  PageStatus,
  ReactPagination,
  stickyColumn
} from './TableHelpers';
import './DataTable.css';

//------------------ @to-do ------------------
/**
 * This table is capable of handling the following:
 *
 * 1. renderSubComponent injecting child component from outside --> done
 * 2. All level sorting --> done
 * 3. Pagination --> done
 * 4. Rows per page --> done
 * 5. Fixed / sticky header and footer rendering for subtotal and grand total --> done
 * 6. column sticky for action button support --> done
 * 7. Drill down return row scroll to and highlight --> done
 * 8. Drill down return reference with row high-light --> done
 * 9. Support of date search and selector for status in column search --> done
 * 10. Hover Effect in tooltip on a particular cell value --> done
 * 11. Table global search across all columns --> done
 * 12. Handle table header and header group --> done
 * 13. Header dynamic wrapping to next line --> done
 * 14. Column hide and show --> done
 * 15. Individual column wise filter --> done
 * 16. Search result highlight --> done
 * 17. Handle Tree data --> done
 * 18. Multilevel search --> done
 * 19. row & column virtualization --> done
 * 20. Multi row selection --> not now
 * 21. Drag columns for reordering --> not now
 *
 * ----> REMEMBER <----
 * in column definition
 * meta: { disableHeaderGroupRendering: false }, -> for sticky header do not use disableHeaderGroupRendering: false always use true
 * for sticky header comment out bootstrap table class responsive, as it overwrites sticky
 */
const TooltipContainerContext = createContext(null);

export const useTooltipContainer = () => useContext(TooltipContainerContext);

/** The page-size picker's choices unless a page passes `pageSizeOptions`. */
const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 50, 100, 500, 1000, 2000];

/** moment's own `aspNetJsonRegex` - a string it parses before trying ISO. */
const ASP_NET_JSON_DATE = /^\/?Date\((-?\d+)/i;

/**
 * A cell value as a UTC moment, or null when it is not a date.
 *
 * The same answer `moment.utc(value)` gives for every value that IS a date,
 * but its last-resort `new Date(value + ' UTC')` is run here rather than by
 * moment, which logs a deprecation warning on that path. A column only NAMED
 * like a date reaches it with text - Bank Statement Format's `dateColumn`
 * ("DATE") and `dateFormats` ("dd-MMM-yyyy") - and was then matched as
 * "invalid date"; null leaves the caller on the cell's own text.
 */
const toUtcMoment = (value) => {
  if (
    value instanceof Date ||
    typeof value === 'number' ||
    moment.isMoment(value)
  ) {
    const parsed = moment.utc(value);
    return parsed.isValid() ? parsed : null;
  }
  // Booleans and the like: moment would only fall back, and fail.
  if (typeof value !== 'string') return null;

  const parsed =
    ASP_NET_JSON_DATE.test(value) ||
    moment.utc(value, moment.ISO_8601).isValid() ||
    moment.utc(value, moment.RFC_2822).isValid()
      ? moment.utc(value)
      : moment.utc(new Date(`${value} UTC`));
  return parsed.isValid() ? parsed : null;
};

const DataTable = ({
  data = [],
  columns = [],
  footerRows = [],
  // Row actions: `{ icon, handler, isShow(row), componentCode?, ... }`.
  // An action with a `componentCode` renders only when the current page's
  // menu grants that code (same rules as useAccessPermission); its `isShow`
  // then decides per row. Without a componentCode, `isShow` alone decides.
  actionIcons: actionIconsProp = [],

  isLoading = false,
  showColVisibilitySetting = true,
  showTableTools = true,
  showColFilter = true,
  canPaginate = true,
  canRenderSubComponent = false, //***** experimental *****
  subTableConfig = null,

  allColMinSize = 50,
  allColMaxSize = 400,
  maxHeight = 600, //***** required for sticky behavior *****
  isHeaderSticky = false,
  isFooterSticky = false,
  isActionSticky = true,

  isTree = false, //***** for tree data 'childKey' is required *****
  childKey = '',
  renderFirstColumHeaderName = false, //***** Removing 1st column header for tree by default *****

  page = 1,
  setPage = () => null,
  size = 1,
  setSize = () => null,
  totalPages = 1,
  totalRecords = 1,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  // Ref to the pagination row, for a page that measures it (e.g. to fit the
  // table to the window).
  paginationRef = null,

  highlightValue = null,
  highlightKey = 'id',

  onFilteredDataChange = null,
  defaultHiddenColumns = null,
  onVisibleColumnsChange = null,
  rowClassName = null,
  isExpanded = false,

  isRowVirtualized = false,
  isColumnVirtualized = false,
  autoFillWidth = true,
  // Opt-in column sizing (2026-11-17). A column that declares `size` (or that
  // the user has resized) keeps exactly that width - even below
  // `allColMinSize`, and it is never stretched. Columns without a `size` get
  // no width and share the rest of the row by content, like any auto-layout
  // table; give one a floor with its own `minSize`. The table fills the
  // container and scrolls sideways only once the declared sizes plus those
  // floors no longer fit. Ignored by the virtualized modes, which need a
  // width on every column. Off by default: most pages declare `size` on just
  // some columns and were laid out against the proportional `autoFillWidth`
  // stretch, so switching them over is a per-page decision.
  respectDeclaredSizes = false,
  // e2e hook for the <table>; override when a page renders more than one.
  testId = 'datatable'
}) => {
  const { selectedTheme } = useContext(ThemeContext);
  const isDark = selectedTheme === 'dark';

  // Permission first, page logic second (2026-11-17; before this the code
  // only named the data-testid, and a page that forgot to repeat the check in
  // `isShow` showed Edit/Delete to everyone). Filtered once here, so an
  // action the user lacks never renders, and the Action column and its width
  // only count what is left. Not an array (`cond && actions`) = no actions.
  const isCodeGranted = useComponentCodeCheck();
  const actionIcons = useMemo(
    () =>
      Array.isArray(actionIconsProp)
        ? actionIconsProp.filter((action) =>
            isCodeGranted(action?.componentCode)
          )
        : [],
    [actionIconsProp, isCodeGranted]
  );

  const dataList = useMemo(() => data, [data]);

  const pageSizeSelectOptions = useMemo(
    () => pageSizeOptions.map((value) => ({ value, label: String(value) })),
    [pageSizeOptions]
  );

  const columnsList = useMemo(() => {
    if (!columns?.length) return [];

    let found = false;

    const injectExpandArrowToFirstLeaf = (cols) =>
      cols.map((col) => {
        // Check if this is a group
        if (col.columns) {
          return {
            ...col,
            columns: injectExpandArrowToFirstLeaf(col.columns)
          };
        }

        // Leaf column
        if (!found && isTree) {
          found = true; // only modify the first one
          return {
            ...col,
            header: ({ table }) => (
              <div
                className="d-flex gap-2"
                style={{
                  cursor: 'pointer'
                }}
                onClick={table.getToggleAllRowsExpandedHandler()}>
                <button
                  type="button"
                  style={{
                    cursor: 'pointer',
                    border: 'none',
                    background: 'none'
                    // marginRight: '0.25rem'
                  }}>
                  {table.getIsAllRowsExpanded() ? (
                    <BsChevronDown />
                  ) : (
                    <BsChevronRight />
                  )}
                </button>

                {renderFirstColumHeaderName && (
                  <span>
                    {typeof col.header === 'function'
                      ? col.header({ table })
                      : col.header || col.id}
                  </span>
                )}
              </div>
            ),
            cell: ({ row, getValue }) => {
              const isLeaf = !row.getCanExpand?.() || row.subRows.length === 0;

              return (
                <div style={{ paddingLeft: `${row.depth * 1}rem` }}>
                  {!isLeaf && row.getCanExpand() ? (
                    <button
                      type="button"
                      onClick={row.getToggleExpandedHandler()}
                      style={{
                        cursor: 'pointer',
                        border: 'none',
                        background: 'none'
                      }}>
                      {row.getIsExpanded() ? (
                        <BsChevronDown />
                      ) : (
                        <BsChevronRight />
                      )}
                    </button>
                  ) : (
                    (col.meta?.leafIcon?.(row.original) ?? '🔵')
                  )}
                  {getValue()}
                </div>
              );
            }
          };
        }

        return col;
      });

    // respectDeclaredSizes: tag the leaves that declared a `size`, and let that
    // size go below the default floor (TanStack clamps `getSize()` to
    // `minSize`, which is `allColMinSize` unless the column sets its own).
    const markDeclaredSizes = (cols) =>
      cols.map((col) => {
        if (col.columns)
          return { ...col, columns: markDeclaredSizes(col.columns) };
        if (typeof col.size !== 'number') return col;
        return {
          ...col,
          minSize: col.minSize ?? Math.min(col.size, allColMinSize),
          meta: { ...col.meta, hasDeclaredSize: true }
        };
      });

    const withExpandArrow = injectExpandArrowToFirstLeaf(columns);
    return respectDeclaredSizes
      ? markDeclaredSizes(withExpandArrow)
      : withExpandArrow;
  }, [columns, isTree, respectDeclaredSizes, allColMinSize]);

  const [columnVisibility, setColumnVisibility] = useState({});
  const [showOptions, setShowOptions] = useState(false);
  const [expanded, setExpanded] = useState(isExpanded);

  const [columnFilters, setColumnFilters] = useState([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [isColFilter, setIsColFilter] = useState(false);
  const [columnSizing, setColumnSizing] = useState({});

  const treeIncludesString = (row, columnId, filterValue) => {
    const value = row.getValue(columnId);

    // Match at current row level
    if (
      value
        ?.toString()
        .toLowerCase()
        .includes(filterValue?.trim()?.toLowerCase())
    ) {
      return true;
    }

    // Check children recursively
    if (row.subRows?.length) {
      return row.subRows.some((child) =>
        treeIncludesString(child, columnId, filterValue)
      );
    }

    return false;
  };

  const dateFilterFn = (row, columnId, filterValue) => {
    const rawDate = row.getValue(columnId);
    if (!rawDate) return false;

    const formatted = moment.utc(rawDate).format('DD MMM YYYY').toLowerCase();
    return formatted.includes(filterValue?.trim()?.toLowerCase());
  };

  const selectorFilterFn = (row, columnId, filterValue) => {
    if (filterValue === '') return true;
    if (String(row.getValue(columnId)) === String(filterValue)) return true;

    // Check children recursively for tree data
    if (row.subRows?.length) {
      return row.subRows.some((child) =>
        selectorFilterFn(child, columnId, filterValue)
      );
    }

    return false;
  };

  const searchValueExists = (obj, value) => {
    if (!obj) return false;
    const lowerValue = value?.trim()?.toLowerCase();

    // Grouped columns (a header spanning several real columns, e.g. one recon
    // GL over its Debit/Credit pair) hold their accessorKeys one level down -
    // read off the top level only, every grouped column is silently
    // unsearchable. Flat tables flatten to themselves, so this is a no-op for
    // every existing consumer.
    const searchableLeafColumns = flattenColumnGroups(columnsList);

    const searchableColumns = searchableLeafColumns
      ?.filter((col) => col?.enableGlobalFilter !== false && col?.accessorKey)
      ?.map((col) => col?.accessorKey);

    // accessorFn-based columns compute a value rather than reading a raw
    // field, so they can't be matched by key like accessorKey columns above.
    const searchableAccessorFnColumns = searchableLeafColumns?.filter(
      (col) =>
        col?.enableGlobalFilter !== false &&
        typeof col?.accessorFn === 'function'
    );

    if (
      searchableAccessorFnColumns?.some((col) => {
        const computed = col.accessorFn(obj);
        return (
          computed != null &&
          computed.toString().toLowerCase().includes(lowerValue)
        );
      })
    ) {
      return true;
    }

    for (const key in obj) {
      if (isTree && key === childKey && Array.isArray(obj[key])) {
        for (const item of obj[key]) {
          if (searchValueExists(item, value)) {
            return true;
          }
        }
        continue;
      }

      if (!searchableColumns?.includes(key)) continue;

      const field = obj[key];

      if (
        typeof field === 'object' &&
        field !== null &&
        !Array.isArray(field)
      ) {
        if (searchValueExists(field, value)) return true;
      } else if (Array.isArray(field)) {
        for (const item of field) {
          if (searchValueExists(item, value)) return true;
        }
      } else if (field) {
        let strVal = field.toString().toLowerCase();

        if (
          key.toLowerCase().includes('date') ||
          (isNaN(field) && moment(field, moment.ISO_8601, true).isValid())
        ) {
          const asDate = toUtcMoment(field);
          if (asDate) strVal = asDate.format('DD MMM YYYY').toLowerCase();
        }

        if (strVal.includes(lowerValue)) {
          return true;
        }
      }
    }

    return false;
  };

  const table = useReactTable({
    data: dataList,
    columns: columnsList,
    defaultColumn: {
      minSize: allColMinSize,
      // size: 150, ***** optional default size *****
      maxSize: allColMaxSize
    },
    state: {
      expanded,
      columnVisibility,
      columnFilters,
      globalFilter,
      columnSizing
    },
    onExpandedChange: setExpanded,
    onGlobalFilterChange: setGlobalFilter,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnSizingChange: setColumnSizing,

    getSubRows: (row) => (isTree && childKey ? row?.[childKey] : null),
    // getRowCanExpand: () => true,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),

    globalFilterFn: (row, columnId, filterValue) => {
      return searchValueExists(row?.original, filterValue);
    },
    // filterFns: 'includesString',
    filterFns: {
      customFilter: treeIncludesString,
      dateFilter: dateFilterFn,
      selectorFilter: selectorFilterFn
    },
    enableGlobalFilter: !isColFilter,
    enableColumnFilters: isColFilter,
    columnResizeMode: 'onChange',
    columnResizeDirection: 'ltr'
    // debugTable: true,
    // debugHeaders: true,
    // debugColumns: true
  });

  // Columns a consumer wants to start UNCHECKED (e.g. an activity report
  // hiding every recon GL whose grand total is zero). Applied as a default,
  // not a lock: once applied, the user's own toggles own the state until the
  // column set or the requested default set actually changes.
  //
  // Keyed on the SIGNATURES rather than the arrays themselves - the pages
  // rebuild both on every response, so an identity-based dep would re-apply
  // the default on each refetch and silently undo whatever the user checked
  // back on. Note TanStack treats a column absent from `columnVisibility` as
  // visible, so this can be computed from props alone, before the table has
  // registered anything.
  const hiddenSignature = (defaultHiddenColumns ?? []).join('|');
  const columnIdSignature = columnsList
    .map((col) => col?.accessorKey ?? col?.id)
    .join('|');

  useEffect(() => {
    if (!defaultHiddenColumns) return;

    setColumnVisibility(
      Object.fromEntries(defaultHiddenColumns.map((id) => [id, false]))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hiddenSignature, columnIdSignature]);

  // Report the visible column ids out, so exports (PDF/Excel) can render the
  // same set the screen shows instead of the full column list.
  useEffect(() => {
    if (!onVisibleColumnsChange) return;

    onVisibleColumnsChange(table.getVisibleLeafColumns().map((col) => col.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [columnVisibility, columnIdSignature, onVisibleColumnsChange]);

  useEffect(() => {
    if (!onFilteredDataChange || !dataList || dataList.length === 0) return;

    // Row COUNT is not a reliable signal that the filter changed: for tree
    // data, a top-level row stays "matched" as long as any descendant does,
    // so refining a filter within the same branch can leave the top-level
    // count unchanged while the actual matches differ. Fire on every
    // columnFilters/dataList/globalFilter change instead (already this
    // effect's deps) — globalFilter must be included too, otherwise typing
    // into the "Search all columns" box never notifies consumers at all,
    // so exports silently ignore it while the on-screen table filters fine.
    const filteredData = table
      .getFilteredRowModel()
      .rows.map((row) => row.original);

    onFilteredDataChange(filteredData, columnFilters, globalFilter);
  }, [columnFilters, dataList, globalFilter, onFilteredDataChange]);

  const getColumnLabel = (column) => {
    const header = column?.columnDef?.header ?? column?.header;

    // If it's a function (e.g. header: () => "Name"), try to call it safely
    if (typeof header === 'function') {
      try {
        return header(); // safe for static header
      } catch {
        return column?.id?.toUpperCase() ?? 'Unknown'; // fallback
      }
    }

    return header || column?.id || 'Unnamed';
  };

  const renderSubComponent = ({ row, subTableConfig }) => {
    const { columns, getData, showActions } = subTableConfig;
    const data = getData(row.original);

    if (!data || data.length === 0) return null;

    return (
      <div
        style={{
          // fontSize: '10px',
          padding: '5px'
        }}>
        <BTable
          // striped
          bordered
          hover
          responsive>
          <thead className="thead-child">
            <tr>
              {columns.map((col, i) => (
                <th key={i}>{col.header}</th>
              ))}
              {showActions && <th className="text-center">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {data?.map((item, rowIndex) => (
              <tr key={rowIndex}>
                {columns.map((col, colIndex) => (
                  <td
                    key={colIndex}
                    style={
                      typeof col?.customCss === 'function'
                        ? col?.customCss(item)
                        : typeof col?.customCss === 'object'
                          ? col?.customCss
                          : undefined
                    }>
                    {col?.cell
                      ? col?.cell(item[col?.accessorKey], item)
                      : item[col?.accessorKey]}
                  </td>
                ))}

                {showActions && (
                  <td className="text-center">
                    <div className="d-flex gap-1 justify-content-center">
                      {actionIcons?.map(
                        (action, index) =>
                          action?.isShow &&
                          action.isShow({ original: item }) && (
                            <ActionButton
                              key={index}
                              action={action}
                              index={index}
                              item={item}
                              containerRef={containerRef}
                            />
                          )
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </BTable>
      </div>
    );
  };

  const toggleWrapperRef = useRef(null);
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        toggleWrapperRef.current &&
        !toggleWrapperRef.current.contains(event.target)
      ) {
        setShowOptions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const SortingIconRenderer = ({ icon }) => {
    return (
      <span style={{ cursor: 'pointer' }} className="ms-2">
        {icon}
      </span>
    );
  };

  const fnSelectedRowStyle = ({ cellValue, columnId }) => {
    const DEFAULT_BG = { background: 'transparent', color: 'inherit' };
    const SELECTED_BG = {
      background: 'var(--table-highlight-bg)',
      color: 'inherit'
    };

    if (cellValue === null || cellValue === undefined) return DEFAULT_BG;

    let formattedCellValue = cellValue.toString().toLowerCase();

    // Special case for date-like columns/values
    if (
      columnId.toLowerCase().includes('date') ||
      (isNaN(cellValue) && moment(cellValue, moment.ISO_8601, true).isValid())
    ) {
      const asDate = toUtcMoment(cellValue);
      if (asDate) {
        formattedCellValue = asDate.format('DD MMM YYYY').toLowerCase();
      }
    }

    // Highlight if global search matches
    if (globalFilter?.trim()) {
      return formattedCellValue.includes(globalFilter?.trim()?.toLowerCase())
        ? SELECTED_BG
        : DEFAULT_BG;
    }

    // Highlight if column filters match this cell
    if (columnFilters?.length > 0) {
      for (const filter of columnFilters) {
        const filterVal = filter.value?.toString()?.trim()?.toLowerCase();
        if (filterVal && formattedCellValue.includes(filterVal)) {
          return SELECTED_BG;
        }
      }
    }

    return DEFAULT_BG;
  };

  const highlightRef = useRef(null);

  useEffect(() => {
    if (!highlightValue || !isTree) return;
    if (highlightRef.current) return;

    const timeout = setTimeout(() => {
      setExpanded(true);
    }, 200);
    return () => clearTimeout(timeout);
  }, []);

  const rows = table.getRowModel().rows;

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    estimateSize: () => 30,
    getScrollElement: () => containerRef.current,
    measureElement:
      typeof window !== 'undefined' &&
      navigator.userAgent.indexOf('Firefox') === -1
        ? (element) => element?.getBoundingClientRect().height
        : undefined,
    overscan: 5,
    enabled: isRowVirtualized
  });

  useEffect(() => {
    if (!highlightValue) return;
    if (highlightRef.current) return;

    const timeout = setTimeout(() => {
      const rows = table.getRowModel().rows;

      const targetIndex = rows.findIndex(
        (row) => row.original?.[highlightKey] === highlightValue
      );

      if (targetIndex === -1) return;

      const highlightRow = () => {
        const targetRow = rows[targetIndex];

        const el = document.getElementById(
          `row-${targetRow.original?.[highlightKey]}`
        );

        if (!el) return;

        el.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });

        el.classList.add('highlight-row');

        highlightRef.current = highlightValue;

        const removeTimeout = setTimeout(() => {
          el.classList.remove('highlight-row');
        }, 5500);

        return () => clearTimeout(removeTimeout);
      };

      // Virtualized table
      if (isRowVirtualized) {
        rowVirtualizer.scrollToIndex(targetIndex, {
          align: 'center'
        });

        requestAnimationFrame(() => {
          highlightRow();
        });
      }

      // Normal table
      else {
        highlightRow();
      }
    }, 300);

    return () => clearTimeout(timeout);
  }, [highlightValue, table.getRowModel().rows.length, rowVirtualizer]);

  //***** Table dynamic height for sticky behavior *****
  const containerRef = useRef(null);
  const [dynamicHeight, setDynamicHeight] = useState(maxHeight);

  useEffect(() => {
    if (isRowVirtualized) setDynamicHeight(maxHeight);
  }, [isRowVirtualized, maxHeight]);

  useEffect(() => {
    if (isLoading) {
      setDynamicHeight(maxHeight);
      return;
    }

    if (!containerRef.current || isTree || isRowVirtualized) return;

    const rowEl = containerRef.current.querySelector('tbody tr');
    const rowHeight = rowEl?.offsetHeight || 40;

    const headerEl = containerRef.current.querySelector('thead');
    const headerHeight = headerEl?.offsetHeight || 50;

    const footerEl = containerRef.current.querySelector('tfoot');
    const footerHeight = footerEl?.offsetHeight || 0;

    const calculatedHeight =
      headerHeight + footerHeight + (dataList?.length || 0) * rowHeight + 100;

    let newHeight = calculatedHeight;

    if (size && size > 1 && dataList?.length >= parseInt(size, 10)) {
      // case: full page → cap at maxHeight
      newHeight = Math.min(maxHeight, calculatedHeight);
    } else if (!size || size <= 1) {
      // case: no pagination / default size = 1 → cap at maxHeight
      newHeight = Math.min(maxHeight, calculatedHeight);
    } else {
      // case: fewer rows than page size → cap at maxHeight
      newHeight = Math.min(maxHeight, calculatedHeight);
    }

    setDynamicHeight(newHeight);
  }, [dataList, size, maxHeight, isLoading]);
  //***** Table dynamic height for sticky behavior *****

  const visibleColumns = table.getVisibleLeafColumns();

  const columnVirtualizer = useVirtualizer({
    count: visibleColumns.length,
    horizontal: true,
    getScrollElement: () => containerRef.current,
    estimateSize: (i) => visibleColumns[i]?.getSize() ?? 150,
    overscan: 3,
    enabled: isColumnVirtualized
  });

  const virtualColumns = isColumnVirtualized
    ? columnVirtualizer.getVirtualItems()
    : null;
  const totalColumnWidth = isColumnVirtualized
    ? columnVirtualizer.getTotalSize()
    : 0;
  const useFlexRows = isRowVirtualized || isColumnVirtualized;

  // The column virtualizer caches every column's width from `estimateSize`
  // and does not re-read it when a width changes (its memo ignores
  // estimateSize). Without this, a user resize or the autoFill stretch left
  // the old offsets in place: a blank strip beside Action and a scroll width
  // that no longer matched the columns (Subsidiary GL, 2026-11-17).
  useLayoutEffect(() => {
    if (isColumnVirtualized) columnVirtualizer.measure();
  }, [columnSizing, columnVisibility, isColumnVirtualized]);

  const actionColWidth =
    actionIcons.length > 0 ? Math.max(actionIcons.length * 38 + 8, 70) : 0;

  // ----- respectDeclaredSizes (see the prop) -----
  const respectSizes = respectDeclaredSizes && !useFlexRows;
  const isSizedColumn = (column) =>
    !!column.columnDef.meta?.hasDeclaredSize ||
    columnSizing[column.id] !== undefined;
  // Width style of one header / body / footer cell. Without the prop it is
  // exactly what each cell set before; `width`/`minWidth` are those values.
  // A group header (colSpan > 1) is never a sized leaf, so its leaves decide.
  const cellWidthStyle = (column, width, minWidth) => {
    if (!respectSizes) return { width, minWidth };
    if (isSizedColumn(column)) {
      const size = column.getSize();
      return { width: size, minWidth: size };
    }
    return { minWidth: column.columnDef.minSize ?? allColMinSize };
  };
  // The table never gets narrower than this; past it, the container scrolls.
  const tableMinWidth = respectSizes
    ? visibleColumns.reduce(
        (sum, col) =>
          sum +
          (isSizedColumn(col)
            ? col.getSize()
            : (col.columnDef.minSize ?? allColMinSize)),
        actionColWidth
      )
    : table.getCenterTotalSize();

  const hasAutoFilled = useRef(false);

  useLayoutEffect(() => {
    if (!autoFillWidth || respectSizes || hasAutoFilled.current) return;
    if (!containerRef.current || !dataList.length) return;

    const containerWidth = containerRef.current.clientWidth;
    const availableWidth = containerWidth - actionColWidth;
    const cols = table.getVisibleLeafColumns();
    const currentTotal = cols.reduce((sum, col) => sum + col.getSize(), 0);
    if (availableWidth <= currentTotal) return;

    const ratio = availableWidth / currentTotal;
    const newSizing = {};
    cols.forEach((col) => {
      newSizing[col.id] = Math.floor(col.getSize() * ratio);
    });
    setColumnSizing(newSizing);
    hasAutoFilled.current = true;
  }, [dataList]);

  return (
    // `.odoo-table-wrap` scopes the redesign's table rules (41px rows, 40px
    // header on --body-bg, zebra-free, hover, selected row) to this component.
    // It declares no overflow of its own — the containerRef div below already
    // owns the scroll container, and a second one would break sticky headers.
    <div
      className="odoo-table-wrap"
      // id="table-container"
      // style={
      //   {
      //     border: '1px solid red',
      //     overflow: 'auto',
      //     // height: maxHeight
      //     ...(dataList?.length > 0 ? { height: maxHeight } : {})
      //   }
      // }
    >
      {dataList?.length > 0 && showTableTools && (
        <div
          className="d-flex mb-3 justify-content-between"
          // style={{ width: tableWidth }}
          // style={{ minWidth: table.getTotalSize() }}
        >
          <div className="d-flex gap-3">
            {/* ************* column visibility settings ************* */}
            {showColVisibilitySetting && (
              <div
                ref={toggleWrapperRef}
                className="column-toggle-wrapper position-relative">
                <button
                  type="button"
                  aria-label="Column visibility"
                  title="Column visibility"
                  aria-expanded={showOptions}
                  onClick={() => setShowOptions((prev) => !prev)}
                  className="btn shadow sharp"
                  style={{
                    backgroundColor: 'var(--primary)',
                    color: 'var(--on-primary)'
                  }}>
                  <AiOutlineSetting className="common-action-icon" />
                </button>

                <div
                  className={`column-toggle-panel ${showOptions ? 'show' : ''}`}
                  // maxHeight, not a fixed height: reports whose columns are
                  // built from the API (recon-GL activity reports, financial
                  // details) can list a dozen-plus columns, and a hard 13rem box
                  // showed roughly one of them - the rest read as "missing"
                  // rather than "scroll for more". Now the panel is as tall as
                  // it needs to be and only scrolls once it runs out of room.
                  style={{
                    maxHeight: '20rem',
                    overflow: 'auto'
                  }}>
                  <div className="px-1 border-bottom border-black">
                    <label className="d-flex align-items-center gap-2">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        checked={table.getIsAllColumnsVisible()}
                        onChange={table.getToggleAllColumnsVisibilityHandler()}
                      />
                      Toggle All
                    </label>
                  </div>
                  {table
                    .getAllLeafColumns()
                    ?.filter((column) => !column.columnDef?.meta?.hideInToggler)
                    ?.map((column) => (
                      <div key={column.id} className="px-1">
                        <label className="d-flex align-items-center gap-2">
                          <input
                            type="checkbox"
                            className="form-check-input"
                            checked={column.getIsVisible()}
                            onChange={column.getToggleVisibilityHandler()}
                          />
                          {/* nowrap: a column label like "Cash For Supplier
                              (11103006)" wrapped onto three lines, so only one
                              or two entries fitted on screen at a time. */}
                          <span className="text-nowrap">
                            {/* A column inside a group can have a header that
                                only makes sense UNDER that group ("Debit",
                                "Credit"), which would list here as a run of
                                identical entries - `togglerLabel` lets such a
                                column spell itself out in full. */}
                            {column.columnDef?.meta?.togglerLabel ??
                              (column.getContext
                                ? flexRender(
                                    column.columnDef.header,
                                    column.getContext()
                                  )
                                : getColumnLabel(column))}
                          </span>
                        </label>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* ************* column filtering toggler ************* */}
            {showColFilter && (
              <Fragment>
                {isColFilter ? (
                  <button
                    type="button"
                    aria-label="Close column filters"
                    title="Close column filters"
                    onClick={() => {
                      setIsColFilter(false);
                      setColumnFilters([]);
                    }}
                    className="btn shadow sharp"
                    style={{
                      backgroundColor: 'var(--danger)',
                      color: 'var(--on-danger)'
                    }}>
                    <AiOutlineClose className="common-action-icon" />
                  </button>
                ) : (
                  <button
                    type="button"
                    aria-label="Filter columns"
                    title="Filter columns"
                    onClick={() => {
                      setIsColFilter(true);
                      setGlobalFilter('');
                    }}
                    className="btn shadow sharp"
                    style={{
                      backgroundColor: 'var(--primary)',
                      color: 'var(--on-primary)'
                    }}>
                    <AiOutlineFilter className="common-action-icon" />
                  </button>
                )}
              </Fragment>
            )}
          </div>

          {/* ************* global search ************* */}
          {!isColFilter && (
            <div className="pe-1">
              <DebouncedInput
                value={globalFilter ?? ''}
                onChange={(value) => setGlobalFilter(value)}
                placeholder="Search all columns..."
                data-testid="datatable-search"
              />
            </div>
          )}
        </div>
      )}

      {/* --- uncomment if you do not want dynamic height --- <div
        style={{
          overflow: 'auto',
          ...(dataList?.length > 0 ? { height: maxHeight } : {})
        }}> */}

      <div
        ref={containerRef}
        style={{
          overflow: 'auto',
          height: dynamicHeight,
          // border: '1px solid red',
          position: 'relative'
        }}>
        <TooltipContainerContext.Provider value={containerRef}>
          <BTable
            // ref={tableRef}
            // striped
            {...(isDark && { borderless: true })}
            data-testid={testId}
            hover
            responsive={!isHeaderSticky && !isFooterSticky}
            size="sm"
            {...{
              style: {
                // border: '1px solid red',
                width: '100%',
                minWidth: tableMinWidth
                // tableLayout: 'fixed'
                // width: table.getCenterTotalSize()
              }
            }}>
            <thead
              className="thead-primary"
              style={{
                ...(isHeaderSticky
                  ? { position: 'sticky', top: -2, zIndex: 5 }
                  : {})
              }}>
              {table.getHeaderGroups().map((headerGroup, rowIndex) => {
                // ************* conditional header group render *************
                // const topOffset = rowIndex * 31;

                const allHidden = headerGroup.headers.every(
                  (header) =>
                    header.column.columnDef?.meta?.disableHeaderGroupRendering
                );
                if (headerGroup.depth === 0 && allHidden) return null; // skip rendering group row
                // ************* conditional header group render *************

                const renderHeaderCell = (header) => (
                  <th
                    key={header.id}
                    colSpan={header.colSpan}
                    style={{
                      ...cellWidthStyle(
                        header.column,
                        header.getSize(),
                        header.column.columnDef.minSize ?? 40
                      ),
                      // A size that is really obeyed can be narrower than a
                      // header word, and `.table-cell-wrap`'s break-word
                      // then splits it ("Configur/ation"). Wrap between
                      // words only: the longest word is the column's floor.
                      ...(respectSizes
                        ? { wordBreak: 'normal', overflowWrap: 'normal' }
                        : {}),
                      ...(useFlexRows ? { flex: '0 0 auto' } : {}),
                      // Match the body cell's own alignment (see the `<td>`
                      // rendering below, same `meta?.align ?? 'left'` default) -
                      // `th, .th { text-align: center }` (DataTable.css) used to
                      // win regardless of a column's actual data alignment, so
                      // a header centered over data that renders flush-left
                      // ("Is Recon"/"Status" excepted, since those set
                      // `meta.align: 'center'`) read as misaligned.
                      textAlign: header.column.columnDef.meta?.align ?? 'left'
                    }}
                    className="table-cell-wrap">
                    {header.isPlaceholder ? null : (
                      <>
                        <div
                          onClick={header.column.getToggleSortingHandler()}
                          title={
                            header.column.getCanSort()
                              ? header.column.getNextSortingOrder() === 'asc'
                                ? 'Sort ascending'
                                : header.column.getNextSortingOrder() === 'desc'
                                  ? 'Sort descending'
                                  : 'Clear sort'
                              : undefined
                          }>
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                          {header.column.getCanSort() &&
                            ({
                              asc: <SortingIconRenderer icon={<BsArrowUp />} />,
                              desc: (
                                <SortingIconRenderer icon={<BsArrowDown />} />
                              )
                            }[header.column.getIsSorted()] ?? (
                              <SortingIconRenderer icon={<BsArrowDownUp />} />
                            ))}
                        </div>
                        {header.column.getCanFilter() ? (
                          <div className="mt-1">
                            <Filter column={header.column} />
                          </div>
                        ) : null}
                      </>
                    )}
                    <div
                      {...{
                        onDoubleClick: () => header.column.resetSize(),
                        onMouseDown: header.getResizeHandler(),
                        onTouchStart: header.getResizeHandler(),
                        className: `resizer ${
                          table.options.columnResizeDirection
                        } ${header.column.getIsResizing() ? 'isResizing' : ''}`
                      }}
                    />
                  </th>
                );

                return (
                  <tr
                    key={headerGroup.id}
                    style={
                      useFlexRows ? { display: 'flex', width: '100%' } : {}
                    }>
                    {isColumnVirtualized ? (
                      <>
                        <th
                          style={{
                            width: virtualColumns[0]?.start ?? 0,
                            padding: 0,
                            border: 0
                          }}
                        />
                        {virtualColumns.map((vCol) => {
                          const header = headerGroup.headers[vCol.index];
                          if (!header) return null;
                          return renderHeaderCell(header);
                        })}
                        <th
                          style={{
                            width:
                              totalColumnWidth -
                              (virtualColumns.at(-1)?.end ?? 0),
                            padding: 0,
                            border: 0
                          }}
                        />
                      </>
                    ) : (
                      headerGroup.headers.map((header) =>
                        renderHeaderCell(header)
                      )
                    )}

                    {actionIcons?.length > 0 && (
                      <th
                        scope="col"
                        className="text-center"
                        style={{
                          ...(isActionSticky ? stickyColumn : {}),
                          background: 'var(--primary)',
                          color: 'var(--on-primary)',
                          width: actionColWidth
                        }}>
                        {columnsList?.length > 0 ? 'Action' : null}
                      </th>
                    )}
                  </tr>
                );
              })}
            </thead>

            {isLoading ? (
              <TableLoaderSkeleton rowCount={10} />
            ) : (
              <tbody
                style={
                  isRowVirtualized
                    ? {
                        position: 'relative',
                        height: rowVirtualizer.getTotalSize()
                      }
                    : {}
                }>
                {rows.length > 0 ? (
                  isRowVirtualized ? (
                    rowVirtualizer.getVirtualItems().map((virtualRow) => {
                      const row = rows[virtualRow.index];
                      if (
                        canRenderSubComponent &&
                        row.original?.isParent === false
                      )
                        return null;

                      const rowBgDef = row
                        .getVisibleCells()
                        .find((cell) => cell.column.columnDef.rowBg)?.column
                        ?.columnDef?.rowBg;
                      const rowBgColor =
                        typeof rowBgDef === 'function'
                          ? rowBgDef(row.original)
                          : (rowBgDef ?? '');

                      return (
                        <Fragment key={row.id}>
                          <tr
                            data-testid="datatable-row"
                            data-row-index={row.index}
                            data-index={virtualRow.index}
                            ref={rowVirtualizer.measureElement}
                            style={{
                              position: 'absolute',
                              transform: `translateY(${virtualRow.start}px)`,
                              display: 'flex',
                              width: '100%',
                              backgroundColor: rowBgColor
                            }}
                            className={
                              typeof rowClassName === 'function'
                                ? rowClassName(row.original)
                                : ''
                            }
                            id={`row-${row?.original?.[highlightKey]}`}>
                            {isColumnVirtualized ? (
                              <>
                                <td
                                  style={{
                                    width: virtualColumns[0]?.start ?? 0,
                                    padding: 0,
                                    border: 0
                                  }}
                                />
                                {virtualColumns.map((vCol) => {
                                  const cell =
                                    row.getVisibleCells()[vCol.index];
                                  if (!cell) return null;
                                  return (
                                    <td
                                      key={cell.id}
                                      data-testid={`datatable-cell-${cell.column.id}`}
                                      className="table-cell-wrap"
                                      style={{
                                        width: cell.column.getSize(),
                                        minWidth:
                                          cell.column.columnDef.minSize ??
                                          allColMinSize,
                                        ...(useFlexRows
                                          ? { flex: '0 0 auto' }
                                          : {}),
                                        fontStyle:
                                          cell.column.columnDef.meta
                                            ?.fontStyle ?? '',
                                        fontWeight:
                                          cell.column.columnDef.meta
                                            ?.fontWeight ?? '',
                                        textAlign:
                                          cell.column.columnDef.meta?.align ??
                                          'left'
                                      }}>
                                      <span
                                        className="d-inline-block"
                                        style={fnSelectedRowStyle({
                                          cellValue: cell.getValue(
                                            cell.column.id
                                          ),
                                          columnId: cell.column.id
                                        })}>
                                        {flexRender(
                                          cell.column.columnDef.cell,
                                          cell.getContext()
                                        )}
                                      </span>
                                    </td>
                                  );
                                })}
                                <td
                                  style={{
                                    width:
                                      totalColumnWidth -
                                      (virtualColumns.at(-1)?.end ?? 0),
                                    padding: 0,
                                    border: 0
                                  }}
                                />
                              </>
                            ) : (
                              row.getVisibleCells().map((cell) => (
                                <td
                                  key={cell.id}
                                  data-testid={`datatable-cell-${cell.column.id}`}
                                  className="table-cell-wrap"
                                  style={{
                                    ...cellWidthStyle(
                                      cell.column,
                                      cell.column.getSize(),
                                      cell.column.columnDef.minSize ??
                                        allColMinSize
                                    ),
                                    ...(useFlexRows
                                      ? { flex: '0 0 auto' }
                                      : {}),
                                    fontStyle:
                                      cell.column.columnDef.meta?.fontStyle ??
                                      '',
                                    fontWeight:
                                      cell.column.columnDef.meta?.fontWeight ??
                                      '',
                                    textAlign:
                                      cell.column.columnDef.meta?.align ??
                                      'left'
                                  }}>
                                  <span
                                    className="d-inline-block"
                                    style={fnSelectedRowStyle({
                                      cellValue: cell.getValue(cell.column.id),
                                      columnId: cell.column.id
                                    })}>
                                    {flexRender(
                                      cell.column.columnDef.cell,
                                      cell.getContext()
                                    )}
                                  </span>
                                </td>
                              ))
                            )}

                            {actionIcons?.length > 0 && (
                              <td
                                style={{
                                  ...(isActionSticky ? stickyColumn : {}),
                                  background: rowBgColor || 'var(--card-bg)',
                                  width: actionColWidth
                                }}>
                                <div className="d-flex gap-1 justify-content-center">
                                  {actionIcons?.map((action, index) =>
                                    action?.isShow && action?.isShow(row) ? (
                                      <ActionButton
                                        key={index}
                                        action={action}
                                        index={index}
                                        item={row.original}
                                        containerRef={containerRef}
                                      />
                                    ) : null
                                  )}
                                </div>
                              </td>
                            )}
                          </tr>
                        </Fragment>
                      );
                    })
                  ) : (
                    table.getRowModel().rows.map((row) => {
                      // Skip child rows completely as it is rendering in the sub-component
                      if (
                        canRenderSubComponent &&
                        row.original?.isParent === false
                      ) {
                        return null;
                      }
                      // Skip child rows completely

                      const rowBgDef = row
                        .getVisibleCells()
                        .find((cell) => cell.column.columnDef.rowBg)?.column
                        ?.columnDef?.rowBg;

                      const rowBgColor =
                        typeof rowBgDef === 'function'
                          ? rowBgDef(row.original)
                          : (rowBgDef ?? '');

                      return (
                        <Fragment key={row.id}>
                          <tr
                            data-testid="datatable-row"
                            data-row-index={row.index}
                            style={{
                              position: 'relative',
                              backgroundColor: rowBgColor,
                              ...(useFlexRows
                                ? { display: 'flex', width: '100%' }
                                : {})
                            }}
                            className={
                              typeof rowClassName === 'function'
                                ? rowClassName(row.original)
                                : ''
                            }
                            key={row.id}
                            id={`row-${row?.original?.[highlightKey]}`}>
                            {isColumnVirtualized ? (
                              <>
                                <td
                                  style={{
                                    width: virtualColumns[0]?.start ?? 0,
                                    padding: 0,
                                    border: 0
                                  }}
                                />
                                {virtualColumns.map((vCol) => {
                                  const cell =
                                    row.getVisibleCells()[vCol.index];
                                  if (!cell) return null;
                                  return (
                                    <td
                                      key={cell.id}
                                      data-testid={`datatable-cell-${cell.column.id}`}
                                      className="table-cell-wrap"
                                      style={{
                                        width: cell.column.getSize(),
                                        minWidth:
                                          cell.column.columnDef.minSize ??
                                          allColMinSize,
                                        ...(useFlexRows
                                          ? { flex: '0 0 auto' }
                                          : {}),
                                        fontStyle:
                                          cell.column.columnDef.meta
                                            ?.fontStyle ?? '',
                                        fontWeight:
                                          cell.column.columnDef.meta
                                            ?.fontWeight ?? '',
                                        textAlign:
                                          cell.column.columnDef.meta?.align ??
                                          'left'
                                      }}>
                                      <span
                                        className="d-inline-block"
                                        style={fnSelectedRowStyle({
                                          cellValue: cell.getValue(
                                            cell.column.id
                                          ),
                                          columnId: cell.column.id
                                        })}>
                                        {flexRender(
                                          cell.column.columnDef.cell,
                                          cell.getContext()
                                        )}
                                      </span>
                                    </td>
                                  );
                                })}
                                <td
                                  style={{
                                    width:
                                      totalColumnWidth -
                                      (virtualColumns.at(-1)?.end ?? 0),
                                    padding: 0,
                                    border: 0
                                  }}
                                />
                              </>
                            ) : (
                              row.getVisibleCells().map((cell) => (
                                <td
                                  key={cell.id}
                                  data-testid={`datatable-cell-${cell.column.id}`}
                                  className="table-cell-wrap"
                                  style={{
                                    ...cellWidthStyle(
                                      cell.column,
                                      cell.column.getSize(),
                                      cell.column.columnDef.minSize ??
                                        allColMinSize
                                    ),
                                    ...(useFlexRows
                                      ? { flex: '0 0 auto' }
                                      : {}),
                                    fontStyle:
                                      cell.column.columnDef.meta?.fontStyle ??
                                      '',
                                    fontWeight:
                                      cell.column.columnDef.meta?.fontWeight ??
                                      '',
                                    textAlign:
                                      cell.column.columnDef.meta?.align ??
                                      'left'
                                  }}>
                                  <span
                                    className="d-inline-block"
                                    style={fnSelectedRowStyle({
                                      cellValue: cell.getValue(cell.column.id),
                                      columnId: cell.column.id
                                    })}>
                                    {flexRender(
                                      cell.column.columnDef.cell,
                                      cell.getContext()
                                    )}
                                  </span>
                                </td>
                              ))
                            )}

                            {actionIcons?.length > 0 && (
                              <td
                                style={{
                                  ...(isActionSticky ? stickyColumn : {}),
                                  background: rowBgColor || 'var(--card-bg)',
                                  width: actionColWidth
                                }}>
                                <div className="d-flex gap-1 justify-content-center">
                                  {actionIcons?.map((action, index) =>
                                    action?.isShow && action?.isShow(row) ? (
                                      <ActionButton
                                        key={index}
                                        action={action}
                                        index={index}
                                        item={row.original}
                                        containerRef={containerRef}
                                      />
                                    ) : null
                                  )}
                                </div>
                              </td>
                            )}
                          </tr>

                          {/*-------------- 2nd row is a custom component -------------- */}
                          {row.getIsExpanded() &&
                            canRenderSubComponent &&
                            subTableConfig && (
                              <tr>
                                <td
                                  colSpan={
                                    row.getVisibleCells().length +
                                    (actionIcons?.length ? 1 : 0)
                                  }>
                                  {renderSubComponent({
                                    row,
                                    subTableConfig,
                                    actionIcons,
                                    containerRef
                                  })}
                                </td>
                              </tr>
                            )}
                          {/*-------------- 2nd row is a custom component -------------- */}
                        </Fragment>
                      );
                    })
                  )
                ) : (
                  <TableNoDataFound
                    colSpan={
                      visibleColumns.length + (actionIcons?.length ? 1 : 0)
                    }
                  />
                )}
              </tbody>
            )}

            {/*-------------- custom footer -------------- */}
            {footerRows.length > 0 && dataList?.length > 0 && (
              <tfoot
                className={isFooterSticky ? 'datatable-footer-sticky' : undefined}
                style={{
                  ...(isFooterSticky
                    ? { position: 'sticky', bottom: -2, zIndex: 5 }
                    : {}),
                  background: 'var(--table-row-muted-bg)',
                  color: 'var(--table-body-text)'
                }}>
                {footerRows.map((footerRow, fIdx) => (
                  <tr
                    key={`footer-${fIdx}`}
                    // className="bg-gray-100 font-semibold"
                  >
                    {table
                      .getAllLeafColumns()
                      ?.filter((col) => col.getIsVisible())
                      ?.map((col) => (
                        <td
                          key={col.id}
                          style={{
                            ...cellWidthStyle(
                              col,
                              col.getSize(),
                              col.columnDef.minSize ?? 40
                            ),
                            textAlign: footerRow?.alignment ?? 'right',
                            fontWeight: 'bold',
                            color: 'var(--table-body-text)'
                          }}
                          className="table-cell-wrap">
                          {footerRow[col.id] ?? ''}
                        </td>
                      ))}
                    {actionIcons?.length > 0 && <td></td>}
                  </tr>
                ))}
              </tfoot>
            )}
            {/*-------------- custom footer -------------- */}

            {/* 
        {table.getFooterGroups().length > 0 && (
          <tfoot>
            {table.getFooterGroups().map((footerGroup) => (
              <tr key={footerGroup.id}>
                {footerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    colSpan={header.colSpan}
                    style={{
                      position: 'sticky',
                      bottom: 0,
                      background: 'var(--primary)',
                      fontWeight: 'bold',
                      textAlign: 'right',
                      color: 'var(--on-primary)'
                    }}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.footer,
                          header.getContext()
                        )}
                  </th>
                ))}
              </tr>
            ))}
          </tfoot>
        )} */}
          </BTable>
        </TooltipContainerContext.Provider>
      </div>

      {/* ************* pagination ************* */}
      {canPaginate && totalRecords > 1 && (
        <div
          ref={paginationRef}
          className="d-flex gap-2 justify-content-between align-items-center"
          // style={{ minWidth: table.getTotalSize() }}
        >
          <div>
            <Select
              classNamePrefix="select"
              isSearchable={false}
              menuPlacement="auto"
              options={pageSizeSelectOptions}
              // The option object itself, not a look-alike: react-select
              // opens on the selected option by looking `value` up BY
              // REFERENCE, so a copy opened on - and highlighted - the first
              // option as well. The copy is only the fallback for a size that
              // is not on the list.
              value={
                pageSizeSelectOptions.find(
                  (option) => option.value === Number(size)
                ) ?? { value: Number(size), label: String(size) }
              }
              onChange={(option) => {
                setSize(option.value);
                setPage(1);
              }}
              styles={{
                control: (base, state) => ({
                  ...base,
                  boxShadow: state.isFocused ? 'none' : base.boxShadow,
                  borderColor: state.isFocused
                    ? 'var(--focus-highlight)'
                    : base.borderColor
                }),
                menu: (base) => ({ ...base, zIndex: 9999 })
              }}
            />
          </div>

          <PageStatus page={page} size={size} totalRecords={totalRecords} />

          <ReactPagination
            currentPage={page || 1}
            setCurrentPage={setPage}
            totalPages={totalPages || 1}
          />
        </div>
      )}
    </div>
  );
};

export default DataTable;
