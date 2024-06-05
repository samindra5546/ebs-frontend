import {
  flexRender,
  getCoreRowModel,
  useReactTable
} from '@tanstack/react-table';
import React from 'react';

export const DetailsTable = ({ title, data, columns }) => {
  const tableInstance = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel()
  });

  const TableHeader = () => (
    <thead>
      {tableInstance.getHeaderGroups().map((headerGroup) => (
        <tr key={headerGroup.id}>
          {headerGroup.headers.map((header, index) => (
            <th
              colSpan={header.colSpan}
              className={`text-dark fw-bold p-2 px-3 ${index !== 0 ? 'text-center' : 'border-right-dashed col-3'}`}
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
  );

  const TableBody = () => (
    <tbody>
      {tableInstance.getRowModel().rows?.map((row, index) => (
        <tr key={index}>
          {row.getVisibleCells().map((cell, index) => (
            <td
              key={index}
              className={`p-3 ${index === 0 ? 'border-right-dashed' : 'text-center'}`}>
              {flexRender(cell.column.columnDef.cell, cell.getContext())}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );

  return (
    <>
      <p className="mb-0 mx-5 fs-4 text-primary" style={{ fontWeight: '500' }}>
        {title}
      </p>
      <div className="mx-4 ticket-card-container break-avoid">
        <table className="custom-ticket-table table table-sm table-borderless">
          <TableHeader />
          <TableBody />
        </table>
      </div>
    </>
  );
};

