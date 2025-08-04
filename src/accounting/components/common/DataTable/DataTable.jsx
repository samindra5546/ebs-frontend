import {
  useReactTable,
  //   ColumnResizeMode,
  getCoreRowModel,
  //   ColumnDef,
  flexRender
  //   ColumnResizeDirection,
} from '@tanstack/react-table';
import React, { useMemo } from 'react';
import './DataTable.css';

import { Table as BTable } from 'react-bootstrap';

const DataTable = ({ data, columns }) => {
  const dataList = useMemo(() => data, [data]);
  const columnsList = useMemo(() => columns, [columns]);

  const table = useReactTable({
    data: dataList,
    columns: columnsList,
    columnResizeMode: 'onChange',
    columnResizeDirection: 'ltr',
    getCoreRowModel: getCoreRowModel(),
    debugTable: true,
    debugHeaders: true,
    debugColumns: true
  });

  return (
    <div>
      <BTable
        // striped
        bordered
        hover
        responsive
        size="sm"
        {...{
          style: {
            width: table.getCenterTotalSize()
          }
        }}>
        <thead className="thead-primary">
          {table.getHeaderGroups().map((headerGroup) => {
            // ************* conditional header group render *************
            const allHidden = headerGroup.headers.every(
              (header) =>
                header.column.columnDef?.meta?.disableHeaderGroupRendering
            );
            if (headerGroup.depth === 0 && allHidden) return null; // skip rendering group row
            // ************* conditional header group render *************

            return (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    colSpan={header.colSpan}
                    style={{
                      width: header.getSize()
                    }}
                    // {...{
                    //   key: header.id,
                    //   colSpan: header.colSpan,
                    //   style: {
                    //     width: header.getSize(),
                    //   },
                    // }}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                    <div
                      {...{
                        onDoubleClick: () => header.column.resetSize(),
                        onMouseDown: header.getResizeHandler(),
                        onTouchStart: header.getResizeHandler(),
                        className: `resizer ${
                          table.options.columnResizeDirection
                        } ${header.column.getIsResizing() ? 'isResizing' : ''}`
                        //   style: {
                        //     transform:
                        //       columnResizeMode === "onEnd" &&
                        //       header.column.getIsResizing()
                        //         ? `translateX(${
                        //             (table.options.columnResizeDirection === "rtl"
                        //               ? -1
                        //               : 1) *
                        //             (table.getState().columnSizingInfo
                        //               .deltaOffset ?? 0)
                        //           }px)`
                        //         : "",
                        //   },
                      }}
                    />
                  </th>
                ))}
              </tr>
            );
          })}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <td
                  key={cell.id}
                  style={{
                    width: cell.column.getSize()
                  }}
                  // {...{
                  //   key: cell.id,
                  //   style: {
                  //     width: cell.column.getSize(),
                  //   },
                  // }}
                >
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </BTable>
    </div>
  );
};

export default DataTable;

