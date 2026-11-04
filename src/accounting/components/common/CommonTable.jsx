// --- third-party packages ---
import React, {
  Fragment,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Table } from 'react-bootstrap';
import { BsX } from 'react-icons/bs';
import { MdDragIndicator } from 'react-icons/md';
import Select from 'react-select';

// --- @accounting module ---
import TableLoaderSkeleton, {
  ReactPagination
} from '@accounting/components/common/DataTable/TableHelpers';

// --- other modules ---
import PermissionWrapper from '@/common/components/AuthorizationComponents/PermissionWrapper';
import { ThemeContext } from '@/context/ThemeContext';
import { format } from '@/shared/utils/dateFns';
import { scrollToTopOnAction } from '@/utilities/helperUtils';
import { actionTestKey } from '@/utilities/testIds';

// --- local ---
import CommonTooltip from './CommonTooltip';
import TableNoDataFound from './TableNoDataFound';

function CActionButton({ action, index, item, hasScrollAnimation = true }) {
  return (
    <PermissionWrapper componentCode={action?.componentCode}>
      <CommonTooltip
        text={action?.tooltip}
        placement={action?.tooltipPlacement}>
        <button
          key={index}
          onClick={() => {
            action?.handler(item);
            hasScrollAnimation ? scrollToTopOnAction() : '';
          }}
          type="button"
          aria-label={action?.tooltip}
          data-testid={`table-action-${actionTestKey(action, index)}`}
          className={`btn shadow btn-xs sharp me-1 ${action?.bgColor}`}
          style={{
            backgroundColor: action?.bgColor
          }} // Set the background color
          disabled={action?.disableHandler && action?.disableHandler(item)}>
          {typeof action?.icon === 'function'
            ? action.icon(item)
            : action?.icon}
        </button>
      </CommonTooltip>
    </PermissionWrapper>
  );
}

// Shared cell markup for a data row - reused by both the plain <tr> and the
// drag-reorderable <tr> so the two rendering paths can't drift apart.
function TableRowCells({
  item,
  index,
  page,
  size,
  headings,
  actionIcons,
  isActionSticky,
  stickyCSS,
  checkPermission,
  hasScrollAnimation
}) {
  return (
    <>
      <td data-testid="table-cell-sl">{(page - 1) * size + index + 1}</td>
      {headings?.map((heading, colIndex) => (
        <td
          key={colIndex}
          // Render-only columns may have no `key`; fall back to position.
          data-testid={`table-cell-${heading.key ?? colIndex}`}
          className={heading.className}
          style={{
            ...heading.style
          }}>
          {heading.render
            ? heading.render(item[heading.key], item)
            : item[heading.key]}
        </td>
      ))}
      {actionIcons.length > 0 && (
        <td
          className="sticky-col-right"
          data-testid="table-actions"
          style={{
            ...(isActionSticky
              ? { ...stickyCSS, backgroundColor: 'var(--card-bg)' }
              : {})
          }}>
          <div className="d-flex gap-1 justify-content-center">
            {actionIcons?.map((action, actionIndex) => (
              <Fragment key={actionIndex}>
                {checkPermission ? (
                  action?.isShow && action?.isShow(item) ? (
                    <CActionButton
                      action={action}
                      index={actionIndex}
                      item={item}
                      hasScrollAnimation={hasScrollAnimation}
                    />
                  ) : (
                    <button disabled className="btn btn-xs sharp me-1" />
                  )
                ) : (
                  <CActionButton
                    action={action}
                    index={actionIndex}
                    item={item}
                    hasScrollAnimation={hasScrollAnimation}
                  />
                )}
              </Fragment>
            ))}
          </div>
        </td>
      )}
    </>
  );
}

// Row used when `enableRowReorder` is on - adds a drag-handle cell and wires
// the row up to dnd-kit's sortable machinery. Kept as its own component
// because `useSortable` is a hook and can't be called conditionally inline
// inside the row-mapping loop.
function DraggableTableRow({ rowId, rowIndex, className, children }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: rowId });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1
  };

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className={className}
      data-testid="table-row"
      data-row-index={rowIndex}>
      <td
        className="text-center"
        style={{ width: '2.5rem', cursor: 'grab' }}
        {...attributes}
        {...listeners}>
        <MdDragIndicator size={20} className="text-muted" />
      </td>
      {children}
    </tr>
  );
}

const CommonTable = ({
  highlightedRow = null,
  headings,
  data,
  isLoading,
  actionIcons = [],
  size,
  setSize,
  page,
  setPage,
  children,
  isActionSticky = false,
  actionHeading = 'Action',
  checkPermission = false,
  hasScrollAnimation = true,
  showTopRow = null,
  enableSearch = false,
  enableRowReorder = false,
  onReorder,
  rowIdKey = 'id',
  // e2e hook for the <table>; override when a page renders more than one.
  testId = 'common-table'
}) => {
  const { selectedTheme } = useContext(ThemeContext);
  const isDark = selectedTheme === 'dark';

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } })
  );

  const getRowId = (item) => item?.[rowIdKey];

  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;

    const oldIndex = filteredData.findIndex(
      (item) => getRowId(item) === active.id
    );
    const newIndex = filteredData.findIndex(
      (item) => getRowId(item) === over.id
    );
    if (oldIndex === -1 || newIndex === -1) return;

    onReorder?.(arrayMove(filteredData, oldIndex, newIndex));
  };

  const stickyCSS = {
    position: 'sticky',
    right: '0',
    zIndex: '1'
  };

  // No pager unless the caller drives one. `page={0} size={0}` is the way to
  // say "unpaginated" (SL still counts 1..n). The setter check is the safety
  // net: without setPage / setSize a page-size pick throws "setSize is not a
  // function", and several unpaginated tables pass `page={1} size={rows.length}`.
  // Replaces the old `disablePagination` prop - callers that still pass it are
  // harmless, it is simply ignored now.
  const isPaginated =
    page > 0 &&
    size > 0 &&
    typeof setPage === 'function' &&
    typeof setSize === 'function';

  const [inputValue, setInputValue] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredData = useMemo(() => {
    // `data?.data`/`data` can arrive as a non-array (e.g. an error message
    // string from a not-yet-implemented endpoint) - guard so a bad response
    // shape can't blow up every consumer's `.map` call below.
    const targetData = Array.isArray(data?.data)
      ? data.data
      : Array.isArray(data)
        ? data
        : [];

    if (!searchTerm) return targetData;

    const lowerQuery = searchTerm.toLowerCase();

    return targetData.filter((item) =>
      Object.values(item).some((value) => {
        if (value === null || value === undefined) return false;
        let compareValue = value;
        if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
          try {
            const dateObj = new Date(value);
            compareValue = format(dateObj, 'dd MMM, yyyy');
          } catch {
            compareValue = value;
          }
        }
        return compareValue.toString().toLowerCase().includes(lowerQuery);
      })
    );
  }, [searchTerm, data]);

  useEffect(() => {
    setSearchTerm(inputValue);
  }, [inputValue]);

  return (
    <Fragment>
      {enableSearch && (
        <div className="d-flex justify-content-end m-3">
          <div className="d-flex gap-2 w-auto align-items-center">
            <div className="position-relative">
              <input
                type="text"
                className="form-control pe-5"
                data-testid="table-search"
                value={inputValue}
                placeholder="Search In Table"
                onChange={(e) => setInputValue(e.target.value)}
              />

              {inputValue && (
                <button
                  type="button"
                  className="btn btn-sm position-absolute end-0 top-50 translate-middle-y me-2 p-0 border-0 bg-transparent"
                  onClick={() => setInputValue('')}
                  style={{ zIndex: 2 }}>
                  <BsX size={20} />
                </button>
              )}
            </div>
            <button
              className="btn btn-secondary"
              onClick={() => setSearchTerm(inputValue)}>
              Search
            </button>
          </div>
        </div>
      )}

      {/* `.odoo-table-wrap` scopes the redesign's table rules (41px rows,
          40px header on --body-bg, zebra-free, hover, selected row) to the
          two shared list components only. It adds no scroll container of its
          own — `responsive` below already provides overflow-x. */}
      <div className="odoo-table-wrap">
        <Table
          // borderless
          {...(isDark && { borderless: true })}
          data-testid={testId}
          responsive
          hover
          // className="primary-table-bordered table-bordered table-hover"
        >
          {showTopRow && <tbody>{showTopRow}</tbody>}
          <thead className="thead-primary">
            <tr>
              {enableRowReorder && (
                <th style={{ width: '2.5rem' }} aria-hidden="true" />
              )}
              <th
                style={{
                  width: `${(data?.data?.length ?? 1).toString().length * 10}px`
                }}>
                SL
              </th>
              {headings?.map((heading, index) => (
                <th
                  key={index}
                  scope="col"
                  className={heading?.className}
                  style={heading?.style}>
                  {heading?.label}
                </th>
              ))}
              {actionIcons.length > 0 && (
                <th
                  scope="col"
                  className="text-center sticky-col-right"
                  style={{
                    width: `${actionIcons.length * 50}px`,
                    ...(isActionSticky ? { ...stickyCSS } : {})
                  }}>
                  {actionHeading}
                </th>
              )}
            </tr>
          </thead>

          {isLoading ? (
            <TableLoaderSkeleton rowCount={10} />
          ) : (
            <tbody>
              {filteredData === 0 || filteredData?.length === 0 ? (
                <TableNoDataFound
                  colSpan={headings?.length + 2 + (enableRowReorder ? 1 : 0)}
                />
              ) : enableRowReorder ? (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}>
                  <SortableContext
                    items={filteredData.map(getRowId)}
                    strategy={verticalListSortingStrategy}>
                    {filteredData?.map((item, index) => (
                      <DraggableTableRow
                        key={getRowId(item)}
                        rowId={getRowId(item)}
                        rowIndex={index}
                        className={
                          item.id === highlightedRow
                            ? 'blink-highlight odoo-row-selected'
                            : ''
                        }>
                        <TableRowCells
                          item={item}
                          index={index}
                          page={page}
                          size={size}
                          headings={headings}
                          actionIcons={actionIcons}
                          isActionSticky={isActionSticky}
                          stickyCSS={stickyCSS}
                          checkPermission={checkPermission}
                          hasScrollAnimation={hasScrollAnimation}
                        />
                      </DraggableTableRow>
                    ))}
                  </SortableContext>
                </DndContext>
              ) : (
                <>
                  {filteredData?.map((item, index) => (
                    <tr
                      key={index}
                      data-testid="table-row"
                      data-row-index={index}
                      className={
                        item.id === highlightedRow
                          ? 'blink-highlight odoo-row-selected'
                          : ''
                      }>
                      <TableRowCells
                        item={item}
                        index={index}
                        page={page}
                        size={size}
                        headings={headings}
                        actionIcons={actionIcons}
                        isActionSticky={isActionSticky}
                        stickyCSS={stickyCSS}
                        checkPermission={checkPermission}
                        hasScrollAnimation={hasScrollAnimation}
                      />
                    </tr>
                  ))}
                </>
              )}
              {children}
            </tbody>
          )}
        </Table>
      </div>

      {!searchTerm && filteredData.length > 0 && isPaginated && (
        <div
          className="d-flex gap-2 justify-content-between align-items-center pt-4"
          data-testid="table-pagination">
          <div style={{ minWidth: '5.5rem' }} data-testid="table-page-size">
            <Select
              classNamePrefix="select"
              isSearchable={false}
              menuPlacement="auto"
              options={[
                { value: 10, label: '10' },
                { value: 20, label: '20' },
                { value: 50, label: '50' },
                { value: 100, label: '100' },
                { value: 500, label: '500' },
                { value: 1000, label: '1000' }
              ]}
              value={{ value: Number(size), label: String(size) }}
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

          <ReactPagination
            currentPage={page}
            setCurrentPage={setPage}
            // `?? 0` preserves the previous behaviour: the flight component
            // defaulted pageCount to 0, which renders nothing at all; the
            // accounting one defaults to 1, which would show a lone "1" for an
            // endpoint that returns rows but no totalPages.
            totalPages={data?.totalPages ?? 0}
          />
        </div>
      )}
    </Fragment>
  );
};

export default CommonTable;
