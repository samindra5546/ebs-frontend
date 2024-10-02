import {
  flexRender,
  getCoreRowModel,
  getFacetedMinMaxValues,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable
} from '@tanstack/react-table';
import React, { useMemo, useState } from 'react';
import { Table } from 'react-bootstrap';
import { AiOutlineCloseCircle } from 'react-icons/ai';
import CustomClearableInput from '../../hook-form-components/CustomClearableInput';
import useUrlPagination from '../../hooks/useUrlPagination';
import CustomTablePagination from './CustomTablePaginations';

/**
 * @typedef {Object} FilterProps
 * @property {String} name - Primary search input name
 * @property {String} placeholder - Placeholder text to show in the single search bar
 * @property {JSX.Element} child - Filter components to render
 * @property {Object} control - Hook form control
 * @property {Function} resetField - Hooko form resetField that resets a single input
 *
 * @callback SearchCallback
 * @param {Object} param - Prop object for the callback function for search
 */

/**
 * @component
 * @param {Object} props - Component props
 * @param {Array.<Object>} props.columns - Table columns
 * @param {String} props.title - Table title
 * @param {Array.<Object>} props.data - Table data
 * @param {Boolean} [props.serverPagination] - Boolean flag that indicates if the table will use server pagination
 * @param {FilterProps} [props.filterProps] - Filter configuration for the table
 * @param {SearchCallback} [props.onSearch] - Callback function to trigger filter search
 * @param {Boolean} [props.isLoading] - Table loading indicator flag
 *
 * @returns {JSX.Element}
 */
export const CustomTable = ({
  columns,
  title,
  data = [],
  serverPagination = false,
  filterProps,
  onSearch,
  isLoading = false
}) => {
  const [globalFilter, setGlobalFilter] = useState('');
  const [isOpen, setOpen] = useState(false);
  const {
    page: serverPage,
    size: serverSize,
    total: serverTotal
  } = useUrlPagination();

  const tableInstance = useReactTable({
    data,
    columns,
    manualPagination: !!serverPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues(),
    onGlobalFilterChanged: setGlobalFilter,

    state: {
      globalFilter: globalFilter.trim()
    }
  });

  const size = useMemo(() => {
    return serverPagination
      ? serverSize
      : tableInstance?.getState().pagination.pageSize;
  }, [serverPagination, serverSize, tableInstance]);

  const page = useMemo(() => {
    return serverPagination
      ? serverPage
      : tableInstance?.getState().pagination.pageIndex + 1;
  }, [serverPagination, serverPage, tableInstance]);

  return (
    <div className="row">
      <div className="col-lg-12">
        <div className="card">
          <TitleWithFilter
            isOpen={isOpen}
            isServerSide={serverPagination}
            filter={globalFilter}
            onSearch={onSearch}
            props={filterProps}
            setFilter={setGlobalFilter}
            setOpen={setOpen}
            title={title}
          />

          <section className="card-body pt-2 ">
            <div className="custom-tour-table-container">
              <Table className="primary-table-bordered table-bordered">
                <TableHeader tableInstance={tableInstance} />

                {isLoading ? (
                  <TableLoader />
                ) : (
                  <TableBody
                    tableInstance={tableInstance}
                    page={page}
                    size={size}
                  />
                )}
              </Table>
            </div>

            <CustomTablePagination
              tableInstance={tableInstance}
              dataLength={serverPagination ? serverTotal : data?.length ?? 0}
              serverPagination={serverPagination}
            />
          </section>
        </div>
      </div>
    </div>
  );
};

function TableGlobalSearch({ value, setValue }) {
  return (
    <div className="search-input">
      <input
        className="form-control pe-5"
        type="text"
        placeholder="Search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      {value && (
        <AiOutlineCloseCircle
          className="search-close"
          onClick={() => setValue()}
        />
      )}
    </div>
  );
}

function TableServerSearch({
  filterProps,
  onSearch = () => {},
  isFilterPanelOpen,
  setIsFilterPanelOpen
}) {
  function handleFilterToggleButtonClick() {
    setIsFilterPanelOpen?.((prev) => !prev);
  }
  const [searchCount, setSearchCount] = useState(false);

  return (
    <div className="d-flex gap-2 align-items-center">
      {filterProps?.name && filterProps?.control && (
        <>
          <CustomClearableInput
            hideLabel
            control={filterProps.control}
            name={filterProps?.name}
            {...(filterProps?.placeholder
              ? { placeholder: filterProps.placeholder }
              : {})}
            handleClear={function () {
              filterProps?.resetField(filterProps?.name);
              searchCount && onSearch();
              setSearchCount(() => false);
            }}
            handleSubmit={() => {
              onSearch();
              setSearchCount(true);
            }}
          />
          <button className="btn btn-primary px-3" onClick={onSearch}>
            Search
          </button>
        </>
      )}

      <div onClick={handleFilterToggleButtonClick} role="button">
        <div
          className={`d-flex justify-content-center align-items-center rounded-1 action-btn-rounded ${isFilterPanelOpen ? 'bg-danger' : 'bg-primary'}`}>
          <i
            className={`fa text-white fs-5 d-block ${isFilterPanelOpen ? 'fa-times' : 'fa-filter'}`}></i>
        </div>
      </div>
    </div>
  );
}

function TableTitle({ title = ' Table Title' }) {
  return <h4 className="card-title">{title}</h4>;
}

function TableLoader() {
  const tablePlaceholder = useMemo(
    () => (
      <tbody>
        {new Array(10).fill(null).map((_, index) => (
          <tr key={index}>
            <td colSpan={99} className="placeholder-glow">
              <div className="placeholder placeholder-table bg-light w-100" />
            </td>
          </tr>
        ))}
      </tbody>
    ),
    []
  );

  return tablePlaceholder;
}

// function EmptyTable() {
//   return (
//     <tbody>
//       <tr>
//         <td colSpan={99} className="text-center py-4">
//           <div className="text-primary fs-5">No data available.</div>
//         </td>
//       </tr>
//     </tbody>
//   );
// }

function EmptyTable() {
  return (
    <tbody
      className="d-flex justify-content-center align-items-center "
      style={{
        width: '75vw'
      }}>
      <div className=" text-primary text-center fs-4">No data available.</div>
    </tbody>
  );
}

const TableHeader = ({ tableInstance }) => {
  return (
    <thead className="thead-primary">
      {tableInstance?.getHeaderGroups()?.map((headerGroup) => (
        <tr key={headerGroup.id}>
          <th scope="col" className="">
            SL
          </th>
          {headerGroup?.headers?.map((header) => (
            <th colSpan={header.colSpan} className="" key={header.id}>
              {header.isPlaceholder
                ? null
                : flexRender(
                    header.column.columnDef.header,
                    header.getContext()
                  )}
            </th>
          ))}
        </tr>
      ))}
    </thead>
  );
};

const TableBody = ({ tableInstance, page, size }) => {
  if (tableInstance?.getRowModel()?.rows?.length === 0) return <EmptyTable />;

  return (
    <tbody>
      {tableInstance?.getRowModel()?.rows?.map((row, idx) => (
        <tr key={idx}>
          <td className="text-center fw-bolder">
            {(page - 1) * size + (idx + 1)}
          </td>
          {row?.getVisibleCells()?.map((cell, idx) => (
            <td key={idx}>
              {flexRender(cell.column.columnDef.cell, cell.getContext())}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
};

function TitleWithFilter({
  title,
  isServerSide,
  props,
  onSearch,
  isOpen,
  setOpen,
  filter,
  setFilter
}) {
  return (
    <section>
      <div className="card-header d-flex justify-content-between gap-2">
        <h4 className="card-title">{title}</h4>
        {isServerSide && props ? (
          <TableServerSearch
            filterProps={props}
            onSearch={onSearch}
            isFilterPanelOpen={isOpen}
            setIsFilterPanelOpen={setOpen}
          />
        ) : !isServerSide ? (
          <div className="search-input">
            <input
              className="form-control pe-5"
              type="text"
              placeholder="Search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
            {filter && (
              <AiOutlineCloseCircle
                className="search-close"
                onClick={() => setFilter(() => '')}
              />
            )}
          </div>
        ) : (
          <></>
        )}
      </div>

      {/* {isOpen && props?.child && ( */}
      <div className={`collapsible ${isOpen ? 'open' : ''}`}>
        {props?.child && <div className=" card-body py-3">{props.child}</div>}
      </div>
      {/* )} */}
    </section>
  );
}
