import {
  getExpandedRowModel,
  useReactTable,
  //   ColumnResizeMode,
  getCoreRowModel,
  //   ColumnDef,
  flexRender
  //   ColumnResizeDirection,
} from '@tanstack/react-table';
import React, { Fragment, useMemo, useState } from 'react';
import './DataTable.css';

import { Table as BTable, Button } from 'react-bootstrap';
import { AiOutlineColumnWidth } from 'react-icons/ai';

const DataTable = ({ data, columns, isColVisibility = true }) => {
  const dataList = useMemo(() => data, [data]);
  const columnsList = useMemo(() => columns, [columns]);
  const [columnVisibility, setColumnVisibility] = useState({});
  const [showOptions, setShowOptions] = useState(false);

  const table = useReactTable({
    data: dataList,
    columns: columnsList,
    defaultColumn: {
      minSize: 50,
      // size: 150, // optional default size
      maxSize: 300
    },
    state: {
      columnVisibility
    },
    onColumnVisibilityChange: setColumnVisibility,
    columnResizeMode: 'onChange',
    columnResizeDirection: 'ltr',
    getSubRows: (row) => row.chartOfAccountTrees,
    getRowCanExpand: () => true,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    debugTable: true,
    debugHeaders: true,
    debugColumns: true
  });

  const getColumnLabel = (column) => {
    const header = column?.columnDef?.header ?? column?.header;

    // If it's a function (e.g. header: () => "Name"), try to call it safely
    if (typeof header === 'function') {
      try {
        return header(); // just call it — usually safe for static header
      } catch {
        return column?.id ?? 'Unknown'; // fallback
      }
    }

    return header || column?.id || 'Unnamed';
  };

  const renderSubComponent = ({ row }) => {
    return (
      <div
        style={{
          fontSize: '10px',
          // border: '1px solid red',
          padding: '10px'
        }}>
        <BTable
          //   striped
          //   bordered
          //   hover
          responsive
          size="sm">
          <thead className="thead-primary">
            <tr>
              <th>Company</th>
              <th>Contact</th>
              <th>Country</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Alfreds Futterkiste</td>
              <td>Maria Anders</td>
              <td>Germany</td>
            </tr>
            <tr>
              <td>Centro comercial Moctezuma</td>
              <td>Francisco Chang</td>
              <td>Mexico</td>
            </tr>
          </tbody>
        </BTable>
      </div>
    );
  };

  const expandAll = () => {
    table?.toggleAllRowsExpanded(true);
  };

  return (
    <div>
      {isColVisibility && (
        <div className="column-toggle-wrapper position-relative">
          <button
            onClick={() => setShowOptions((prev) => !prev)}
            className="btn btn-success shadow sharp me-1">
            <AiOutlineColumnWidth className="fs-3" />
          </button>

          <div className={`column-toggle-panel ${showOptions ? 'show' : ''}`}>
            <div className="px-1 border-bottom border-black">
              <label>
                <input
                  type="checkbox"
                  className="form-check-input"
                  checked={table.getIsAllColumnsVisible()}
                  onChange={table.getToggleAllColumnsVisibilityHandler()}
                />{' '}
                Toggle All
              </label>
            </div>
            {table.getAllLeafColumns().map((column) => (
              <div key={column.id} className="px-1">
                <label>
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={column.getIsVisible()}
                    onChange={column.getToggleVisibilityHandler()}
                  />{' '}
                  {/* {column.id} */}
                  {column.getContext
                    ? flexRender(column.columnDef.header, column.getContext())
                    : getColumnLabel(column)}
                </label>
              </div>
            ))}
          </div>
        </div>
      )}

      <Button
        type="button"
        variant="primary"
        className="my-2"
        onClick={expandAll}>
        Expand All
      </Button>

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
                      width: header.getSize(),
                      minWidth: header.column.columnDef.minSize ?? 40
                    }}
                    className="table-cell-wrap"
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
          {table.getRowModel().rows.map((row) => {
            return (
              <Fragment key={row.id}>
                <tr key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className="table-cell-wrap"
                      style={{
                        width: cell.column.getSize(),
                        minWidth: cell.column.columnDef.minSize ?? 40,
                        textAlign: cell.column.columnDef.meta?.align ?? 'left' // render value based on meta alignment
                      }}
                      // {...{
                      //   key: cell.id,
                      //   style: {
                      //     width: cell.column.getSize(),
                      //   },
                      // }}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </td>
                  ))}
                </tr>

                {row.getIsExpanded() && (
                  <tr>
                    {/* 2nd row is a custom 1 cell row */}
                    <td colSpan={row.getVisibleCells().length}>
                      {renderSubComponent({ row })}
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </BTable>
    </div>
  );
};

export default DataTable;

