import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable
} from '@tanstack/react-table';
import React from 'react';
import { Table } from 'react-bootstrap';
import TourTablePaginationClient from '../common/TourTablePaginationClient';
import useTourUrlPagination from '../../hooks/useTourUrlPagination';

export const CustomTourTableClient = ({
  columns,
  title,
  data,
  serverPagination = false,
  showTitle = true,
  showSearchBar = true,
  showPagination = true
}) => {
  const [filtering, setFiltering] = React.useState('');
  const {
    page: serverPage,
    size: serverSize,
    total: serverTotal
  } = useTourUrlPagination();

  const tableInstance = useReactTable({
    data: data || [],
    columns: columns,
    manualPagination: !!serverPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    state: {
      globalFilter: filtering.trim()
    },
    onGlobalFilterChanged: setFiltering
  });
  const size = serverPagination
    ? serverSize
    : tableInstance?.options.state.pagination.pageSize;
  const page = serverPagination
    ? serverPage
    : tableInstance?.options.state.pagination.pageIndex + 1;

  return (
    <div>
      <div className="d-flex justify-content-end"></div>
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            {(showTitle || showSearchBar) && (
              <div className="card-header d-flex justify-content-between gap-2">
                {showTitle && <h4 className="card-title">{title}</h4>}
                {showSearchBar && (
                  <TableSearchBar value={filtering} setValue={setFiltering} />
                )}
              </div>
            )}
            <div className="card-body" style={{ paddingTop: '10px' }}>
              <div className="custom-tour-table-container">
                <Table className="primary-table-bordered table-bordered">
                  <thead className="thead-primary">
                    {tableInstance.getHeaderGroups().map((headerGroup) => (
                      <tr key={headerGroup.id}>
                        <th scope="col">SL</th>
                        {headerGroup.headers.map((header) => (
                          <th
                            colSpan={header.colSpan}
                            className=""
                            key={header.id}>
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

                  {tableInstance?.getRowModel()?.rows?.length > 0 ? (
                    <tbody>
                      {tableInstance.getRowModel().rows?.map((row, idx) => (
                        <tr key={idx}>
                          <td className="text-center">
                            {(page - 1) * size + (idx + 1)}
                          </td>
                          {row.getVisibleCells().map((cell, idx) => (
                            <td key={idx}>
                              {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext()
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  ) : (
                    <tbody>
                      <tr>
                        <td colSpan={99} className="text-center py-4">
                          <div className="text-primary fs-5">
                            No data available.
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  )}
                </Table>
              </div>

              <TourTablePaginationClient
                tableInstance={tableInstance}
                dataLength={serverPagination ? serverTotal : data?.length ?? 0}
                serverPagination={serverPagination}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const TableSearchBar = ({ value, setValue }) => {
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
};
