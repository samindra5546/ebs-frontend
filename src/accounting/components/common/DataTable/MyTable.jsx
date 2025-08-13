import React, { useMemo, useState } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel
} from '@tanstack/react-table';

export default function MyTable({ dataList }) {
  const [columnFilters, setColumnFilters] = useState([]);
  const [isColFilter, setIsColFilter] = useState(false);

  const columnsList = useMemo(
    () => [
      {
        accessorKey: 'firstName',
        header: 'First Name',
        filterFn: 'includesString', // tells the table how to filter this column
        cell: (info) => info.getValue()
      },
      {
        accessorKey: 'lastName',
        header: 'Last Name',
        filterFn: 'includesString',
        cell: (info) => info.getValue()
      }
    ],
    []
  );

  const table = useReactTable({
    data: dataList,
    columns: columnsList,
    state: { columnFilters },
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    enableColumnFilters: isColFilter
  });

  return (
    <div>
      <label>
        Enable Column Filters:
        <input
          type="checkbox"
          checked={isColFilter}
          onChange={() => setIsColFilter((prev) => !prev)}
        />
      </label>

      {/* {isColFilter && (
        <div style={{ margin: '8px 0' }}>
          {table.getAllColumns()
            .filter(col => col.getCanFilter())
            .map(column => (
              <div key={column.id}>
                <input
                  placeholder={`Filter ${column.id}`}
                  value={column.getFilterValue() ?? ''}
                  onChange={e => column.setFilterValue(e.target.value)}
                />
              </div>
            ))}
        </div>
      )} */}

      {isColFilter && (
        <table>
          <thead>
            <tr>
              {table
                .getAllColumns()
                .filter((col) => col.getCanFilter())
                .map((column, index) => (
                  <th key={index}>{column?.columnDef?.header}</th>
                ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              {table
                .getAllColumns()
                .filter((col) => col.getCanFilter())
                .map((column, index) => (
                  <td key={index}>
                    <input
                      className="form-control"
                      placeholder={`Filter ${column.id}`}
                      value={column.getFilterValue() ?? ''}
                      onChange={(e) => column.setFilterValue(e.target.value)}
                    />
                  </td>
                ))}
            </tr>
          </tbody>
        </table>
      )}

      <div className="mt-3">
        <table>
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : header.column.columnDef.header}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id}>{cell.renderValue()}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

