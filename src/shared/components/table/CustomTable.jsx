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
import CustomTablePagination from './CustomTablePaginations';
import useUrlPagination from '../../hooks/useUrlPagination';

export const CustomTable = ({
  columns,
  title,
  data = [],
  serverPagination = false,
  isLoading = false
}) => {
  const [globalFilter, setGlobalFilter] = useState('');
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
            <th scope="col">SL</th>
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
            <td className="text-center">{(page - 1) * size + (idx + 1)}</td>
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
          <section
            className={`card-header d-flex ${title ? 'justify-content-between' : 'justify-content-end'} gap-2`}>
            {title && <TableTitle title={title} />}
            <TableGlobalSearch
              value={globalFilter}
              setValue={setGlobalFilter}
            />
          </section>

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
      <input
        className="form-control"
        type="text"
        placeholder="Search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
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

function EmptyTable() {
  return (
    <tbody>
      <tr>
        <td colSpan={99} className="text-center py-4">
          <div className="text-primary fs-5">No data available.</div>
        </td>
      </tr>
    </tbody>
  );
}
