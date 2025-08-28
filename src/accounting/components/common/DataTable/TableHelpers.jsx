import { useEffect, useMemo, useRef, useState } from 'react';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { AiOutlineClose } from 'react-icons/ai';
import { MdNavigateBefore, MdNavigateNext } from 'react-icons/md';
import ReactPaginate from 'react-paginate';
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
    console.log('working');
    // if (!showPopover) {
    //   action?.handler(item);
    // }
  };

  const handleRightClick = (e) => {
    e.preventDefault();
    setShowPopover(true);
  };

  const handleOpenInNewTab = () => {
    // action?.handler(item, true);
    setShowPopover(false);
    console.log('new window');
    // window.open(`/ledger-report-summary`, '_blank');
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
    <div>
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
          onClick={handleLeftClick}
          onContextMenu={!!action?.isPopOver ? handleRightClick : null}
          className={`btn shadow btn-xs sharp me-1 ${action?.bgColor}`}
          style={{
            backgroundColor: action?.bgColor
          }}
          disabled={action?.disableHandler && action?.disableHandler(item)}>
          {action?.icon}
        </button>
      </OverlayTrigger>

      {showPopover && (
        <div
          ref={popoverRef}
          className={`customPopoverBox border rounded p-2 bg-white shadow`}
          // className={`${popOverStyle.customPopoverBox} border rounded p-2 bg-white shadow`}
          style={{
            position: 'absolute',
            top: 0,
            right: 30
            //   zIndex: 9999
          }}>
          <button className="btn btn-link p-0" onClick={handleOpenInNewTab}>
            Open in New Tab
          </button>
        </div>
      )}
    </div>
  );
}

// function CActionButton({ action, index, item }) {
//   const [showPopover, setShowPopover] = useState(false);
//   // const [position, setPosition] = useState({ top: 0, left: 0 });
//   const buttonRef = useRef(null);
//   const popoverRef = useRef(null);

//   const handleLeftClick = () => {
//     if (!showPopover) {
//       action?.handler(item);
//     }
//   };

//   const handleRightClick = (e) => {
//     e.preventDefault();

//     // const rect = buttonRef.current.getBoundingClientRect();
//     // console.log(rect);
//     // setPosition({ top: rect.bottom + 5, left: rect.left });
//     setShowPopover(true);
//   };

//   const handleOpenInNewTab = () => {
//     action?.handler(item, true);
//     setShowPopover(false);

//     // window.open(`/ledger-report-summary`, '_blank');
//   };

//   useEffect(() => {
//     const handleClickOutside = (e) => {
//       if (
//         popoverRef.current &&
//         !popoverRef.current.contains(e.target) &&
//         !buttonRef.current.contains(e.target)
//       ) {
//         setShowPopover(false);
//       }
//     };
//     document.addEventListener('mousedown', handleClickOutside);
//     return () => document.removeEventListener('mousedown', handleClickOutside);
//   }, []);

//   return (
//     <div style={{ position: 'relative' }}>
//       <CommonTooltip text={action?.tooltip}>
//         <button
//           key={index}
//           ref={buttonRef}
//           onClick={handleLeftClick}
//           onContextMenu={!!action?.isPopOver ? handleRightClick : null}
//           className={`btn  shadow btn-xs sharp me-1 ${action?.bgColor}`}
//           style={{
//             backgroundColor: action?.bgColor
//           }}
//           disabled={action?.disableHandler && action?.disableHandler(item)}>
//           {action?.icon}
//         </button>
//       </CommonTooltip>

//       {showPopover && (
//         <div
//           ref={popoverRef}
//           className={`${popOverStyle.customPopoverBox} border rounded p-2 bg-white shadow`}
//           style={{
//             position: 'absolute',
//             top: 0,
//             right: 30,
//             // top: position.top,
//             // left: position.left,
//             zIndex: 9999
//           }}>
//           <button className="btn btn-link p-0" onClick={handleOpenInNewTab}>
//             Open in New Tab
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }

export function CustomOverlay({ body = '', maxLength = 50 }) {
  if (!body) return null;

  const containerRef = useTooltipContainer();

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
    return (
      <select
        style={{ height: '35px', color: 'black', borderRadius: '7px' }}
        value={columnFilterValue ?? ''}
        onChange={(e) => column.setFilterValue(e.target.value || '')}>
        {meta.filterOptions?.map((opt) => (
          <option key={String(opt.value)} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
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
            color: '#000'
          }}
        />
      )}
    </div>
  );
}

export function PageStatus({ page, size, totalRecords }) {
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
  return (
    <div className="react__pagination">
      <ReactPaginate
        forcePage={currentPage - 1}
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
        pageCount={totalPages ?? 0}
        renderOnZeroPageCount={null}
      />
    </div>
  );
};

export const TableLoaderSkeleton = ({ rowCount = 10 }) => {
  const tablePlaceholder = useMemo(
    () => (
      <tbody>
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

