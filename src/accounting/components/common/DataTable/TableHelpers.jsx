// --- third-party packages ---
import { useEffect, useMemo, useRef, useState } from 'react';
import { Overlay, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { createPortal } from 'react-dom';
import { AiOutlineClose } from 'react-icons/ai';
import { MdNavigateBefore, MdNavigateNext } from 'react-icons/md';
import ReactPaginate from 'react-paginate';
import Select from 'react-select';

// --- other modules ---
import { actionTestKey } from '@/utilities/testIds';

// --- local ---
import { useTooltipContainer } from './DataTable';

export const stickyColumn = {
  position: 'sticky',
  right: 0
};

export function ActionButton({ action, index, item, containerRef }) {
  const [showPopover, setShowPopover] = useState(false);
  const buttonRef = useRef(null);
  const popoverRef = useRef(null);

  const handleLeftClick = () => {
    if (!showPopover) {
      action?.handler(item);
    }
  };

  const handleRightClick = (e) => {
    e.preventDefault();
    setShowPopover(true);
  };

  const handleOpenInNewTab = () => {
    setShowPopover(false);
    action?.rightClickHandler(item);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target) &&
        !buttonRef.current.contains(e.target)
      ) {
        setShowPopover(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <>
      <OverlayTrigger
        container={containerRef?.current}
        overlay={
          <Tooltip id={index} className="custom-tooltip-style">
            {action?.tooltip}
          </Tooltip>
        }>
        <button
          key={index}
          // onClick={() => {
          //   action?.handler(item);
          //   // scrollToTopOnAction();
          // }}
          ref={buttonRef}
          aria-label={action?.tooltip}
          data-testid={`datatable-action-${actionTestKey(action, index)}`}
          onClick={handleLeftClick}
          onContextMenu={!!action?.canRightClick ? handleRightClick : null}
          className={`btn shadow btn-xs sharp me-1 ${action?.bgColor}`}
          style={{
            backgroundColor: action?.bgColor
          }}
          disabled={action?.disableHandler && action?.disableHandler(item)}>
          {action?.icon}
        </button>
      </OverlayTrigger>

      {
        showPopover &&
          createPortal(
            <div
              ref={popoverRef}
              className="customPopoverBox border rounded p-2 shadow"
              style={{
                position: 'absolute',
                minWidth: '160px',
                top:
                  buttonRef.current?.getBoundingClientRect().top +
                  window.scrollY +
                  25,
                left: buttonRef.current?.getBoundingClientRect().left - 120,
                backgroundColor: 'var(--card-bg)',
                color: 'var(--table-body-text)'
              }}>
              <button className="btn btn-link p-0" onClick={handleOpenInNewTab}>
                Open in New Tab
              </button>
            </div>,
            document.body
          )

        // <Overlay
        //   container={containerRef?.current}
        //   target={buttonRef.current}
        //   show={true}
        //   placement="bottom">
        //   {({
        //     placement: _placement,
        //     arrowProps: _arrowProps,
        //     show: _show,
        //     popper: _popper,
        //     hasDoneInitialMeasure: _hasDoneInitialMeasure,
        //     ...props
        //   }) => (
        //     <div
        //       {...props}
        //       style={{
        //         position: 'absolute',
        //         backgroundColor: 'rgba(255, 100, 100, 0.85)',
        //         padding: '2px 10px',
        //         color: 'white',
        //         borderRadius: 3,
        //         ...props.style
        //       }}>
        //       Simple tooltip
        //     </div>
        //   )}
        // </Overlay>
      }
    </>
  );
}

export function CustomOverlay({ body = '', maxLength = 50 }) {
  // The hook comes BEFORE the empty-body return: a cell whose text goes from
  // empty to filled (paging onto another row) would otherwise call a different
  // number of hooks between renders and React throws.
  const containerRef = useTooltipContainer();

  if (!body) return null;

  if (body.length <= maxLength) {
    return <span>{body}</span>;
  }

  return (
    <OverlayTrigger
      container={containerRef?.current}
      placement="top"
      overlay={<Tooltip className="custom-overlay-style">{body}</Tooltip>}>
      <span
        className="d-inline-block text-truncate"
        style={{ maxWidth: '200px' }}>
        {body}
      </span>
    </OverlayTrigger>
  );
}

export function Filter({ column }) {
  const columnFilterValue = column.getFilterValue();
  const meta = column.columnDef.meta || {};

  if (meta.filterType === 'select') {
    const options = meta.filterOptions?.map((opt) => ({
      value: String(opt.value),
      label: opt.label
    }));

    const selectedOption =
      options?.find((opt) => opt.value === String(columnFilterValue ?? '')) ||
      options?.[0];

    return (
      <Select
        classNamePrefix="select"
        isSearchable={false}
        menuPlacement="auto"
        menuPortalTarget={document.body}
        options={options}
        value={selectedOption}
        onChange={(option) => column.setFilterValue(option?.value || '')}
        styles={{
          // The closed control sits inside the header <th> (var(--primary)
          // background) in its own boxed surface (DataTable.css gives it
          // var(--card-bg)/var(--border-color), same as the text filter
          // input) - so its text reads var(--text-main), matched to that
          // box's own background, not the header's white. Focus border uses
          // var(--on-primary) for contrast against the header around the box.
          control: (base, state) => ({
            ...base,
            color: 'var(--text-main)',
            boxShadow: state.isFocused ? 'none' : base.boxShadow,
            borderColor: state.isFocused
              ? 'var(--on-primary)'
              : base.borderColor
          }),
          singleValue: (base) => ({
            ...base,
            color: 'var(--text-main)'
          }),
          placeholder: (base) => ({
            ...base,
            color: 'var(--text-muted)'
          }),
          // The OPEN menu is a separate surface (menu below sets
          // var(--card-bg)), so its option list keeps the table's normal
          // body text color, same as the closed control.
          option: (base) => ({
            ...base,
            color: 'var(--table-body-text)'
          }),
          menuPortal: (base) => ({ ...base, zIndex: 9999 }),
          menu: (base) => ({ ...base, zIndex: 9999 })
        }}
      />
    );
  }

  return (
    <DebouncedInput
      type="text"
      value={columnFilterValue ?? ''}
      onChange={(value) => column.setFilterValue(value)}
      placeholder={`Search...`}
    />
  );
}

export function DebouncedInput({
  value: initialValue,
  onChange,
  debounce = 500,
  ...props
}) {
  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      onChange(value);
    }, debounce);

    return () => clearTimeout(timeout);
  }, [value]);

  return (
    <div
      style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
      <input
        {...props}
        className="form-control"
        style={{ paddingRight: '1.75rem' }}
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      {value && (
        <AiOutlineClose
          onClick={(e) => setValue('')}
          style={{
            position: 'absolute',
            right: '8px',
            cursor: 'pointer',
            color: 'var(--table-body-text)'
          }}
        />
      )}
    </div>
  );
}

export function PageStatus({ page, size, totalRecords }) {
  if (!totalRecords) {
    return <div>Showing 0 of 0</div>;
  }

  const start = (page - 1) * size + 1;
  const end = Math.min(page * size, totalRecords);

  return (
    <div>
      Showing {start} - {end} of {totalRecords}
    </div>
  );
}

export const ReactPagination = ({
  currentPage,
  setCurrentPage,
  totalPages
}) => {
  const safeForcePage =
    totalPages && totalPages > 0
      ? Math.min(currentPage - 1, totalPages - 1)
      : 0;

  return (
    <div className="react__pagination">
      <ReactPaginate
        forcePage={safeForcePage}
        activeClassName={'item active-pagination '}
        breakClassName={'item break-me'}
        breakLabel="..."
        containerClassName={'pagination'}
        disabledClassName={'disabled-page'}
        marginPagesDisplayed={2}
        nextClassName={'item next '}
        nextLabel={<MdNavigateNext size={25} />}
        previousClassName={'item previous'}
        previousLabel={<MdNavigateBefore size={25} />}
        onPageChange={(e) => setCurrentPage(e.selected + 1)}
        pageClassName={'item pagination-page '}
        pageRangeDisplayed={1}
        pageCount={totalPages ?? 1}
        renderOnZeroPageCount={null}
      />
    </div>
  );
};

export const TableLoaderSkeleton = ({ rowCount = 10 }) => {
  const tablePlaceholder = useMemo(
    () => (
      <tbody data-testid="table-loading">
        {new Array(parseInt(rowCount, 10)).fill(null).map((_, index) => (
          <tr key={index + 1}>
            <td colSpan={99} className="placeholder-glow">
              <div className="placeholder placeholder-table bg-light w-100" />
            </td>
          </tr>
        ))}
      </tbody>
    ),
    [rowCount]
  );

  return tablePlaceholder;
};

export default TableLoaderSkeleton;
