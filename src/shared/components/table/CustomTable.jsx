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
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);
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

  const size = serverPagination
    ? serverSize
    : tableInstance?.getState().pagination.pageSize;
  const page = serverPagination
    ? serverPage
    : tableInstance?.getState().pagination.pageIndex + 1;

  const TableHeader = () => {
    return (
      <thead className="thead-primary">
        {tableInstance.getHeaderGroups().map((headerGroup) => (
          <tr key={headerGroup.id}>
            <th scope="col" className="fw-bolder">
              SL
            </th>
            {headerGroup.headers.map((header) => (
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

  const TableBody = () => {
    if (tableInstance?.getRowModel()?.rows?.length === 0) return <EmptyTable />;

    return (
      <tbody>
        {tableInstance.getRowModel().rows?.map((row, idx) => (
          <tr key={idx}>
            <td className="text-center fw-bolder">
              {(page - 1) * size + (idx + 1)}
            </td>
            {row.getVisibleCells().map((cell, idx) => (
              <td key={idx}>
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    );
  };

  return (
    <div className="row">
      <div className="col-lg-12">
        <div className="card">
          <section className="card-header d-flex justify-content-between gap-2">
            <TableTitle title={title} />
            {serverPagination && filterProps && (
              <TableServerSearch
                filterProps={filterProps}
                onSearch={onSearch}
                isFilterPanelOpen={isFilterPanelOpen}
                setIsFilterPanelOpen={setIsFilterPanelOpen}
              />
            )}

            {!serverPagination && !filterProps && (
              <TableGlobalSearch
                value={globalFilter}
                setValue={setGlobalFilter}
              />
            )}
          </section>

          {isFilterPanelOpen && filterProps?.child && (
            <div className="user-select-none">
              <div className="card mb-3">
                <div className="card-body py-3">{filterProps.child}</div>
              </div>
            </div>
          )}

          <section className="card-body" style={{ paddingTop: '10px' }}>
            <div className="custom-tour-table-container">
              <Table className="primary-table-bordered table-bordered">
                <TableHeader />

                {isLoading ? <TableLoader /> : <TableBody />}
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
    <div className="">
      {
        <input
          className="form-control"
          type="text"
          placeholder="Search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      }
    </div>
  );
}

function TableServerSearch({
  filterProps,
  onSearch,
  isFilterPanelOpen,
  setIsFilterPanelOpen
}) {
  function handleFilterToggleButtonClick() {
    setIsFilterPanelOpen?.((prev) => !prev);
  }

  return (
    <div className="d-flex gap-2 align-items-center">
      {filterProps?.name && filterProps?.control && (
        <CustomClearableInput
          control={filterProps.control}
          name={filterProps.name}
          {...(filterProps?.placeholder
            ? { placeholder: filterProps.placeholder }
            : {})}
          hideLabel
          handleClear={function () {
            filterProps?.resetField(filterProps?.name);
            onSearch?.();
          }}
          handleSubmit={() => onSearch?.()}
        />
      )}

      <button className="btn btn-primary px-3" onClick={onSearch}>
        Search
      </button>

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
    <div
      className="d-flex justify-content-center align-items-center "
      style={{
        width: '75vw'
      }}>
      <div className=" text-primary text-center fs-4">No data available.</div>
    </div>
  );
}
