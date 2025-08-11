import {
  getExpandedRowModel,
  useReactTable,
  //   ColumnResizeMode,
  getCoreRowModel,
  //   ColumnDef,
  flexRender,
  getSortedRowModel
  //   ColumnResizeDirection,
} from '@tanstack/react-table';
import React, { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import './DataTable.css';

import { Table as BTable, Button } from 'react-bootstrap';
import { AiOutlineColumnWidth } from 'react-icons/ai';
import {
  BsChevronDown,
  BsChevronRight,
  BsArrowDown,
  BsArrowUp,
  BsArrowDownUp
} from 'react-icons/bs';

const DataTable = ({
  data = [],
  columns = [],
  isColVisibility = true,
  isRenderSubComponent = false,

  isTree = false, //***** for tree data 'childrenKey' is required *****
  childrenKey = '',
  renderFirstColumHeaderName = false //***** Removing 1st column header for tree by default *****
}) => {
  const dataList = useMemo(() => data, [data]);

  const columnsList = useMemo(() => {
    if (!columns?.length) return [];

    let found = false;

    const injectExpandArrowToFirstLeaf = (cols) =>
      cols.map((col) => {
        // Check if this is a group
        if (col.columns) {
          return {
            ...col,
            columns: injectExpandArrowToFirstLeaf(col.columns)
          };
        }

        // Leaf column
        if (!found && isTree) {
          found = true; // only modify the first one
          return {
            ...col,
            header: ({ table }) => (
              <div
                className="d-flex gap-2"
                style={{
                  cursor: 'pointer'
                }}
                onClick={table.getToggleAllRowsExpandedHandler()}>
                <button
                  style={{
                    cursor: 'pointer',
                    border: 'none',
                    background: 'none'
                    // marginRight: '0.25rem'
                  }}>
                  {table.getIsAllRowsExpanded() ? (
                    <BsChevronDown />
                  ) : (
                    <BsChevronRight />
                  )}
                </button>

                {renderFirstColumHeaderName && (
                  <span>
                    {typeof col.header === 'function'
                      ? col.header({ table })
                      : col.header || col.id}
                  </span>
                )}
              </div>
            ),
            cell: ({ row, getValue }) => {
              const isLeaf = !row.getCanExpand?.() || row.subRows.length === 0;

              return (
                <div style={{ paddingLeft: `${row.depth * 1}rem` }}>
                  {!isLeaf && row.getCanExpand() ? (
                    <button
                      onClick={row.getToggleExpandedHandler()}
                      style={{
                        cursor: 'pointer',
                        border: 'none',
                        background: 'none'
                      }}>
                      {row.getIsExpanded() ? (
                        <BsChevronDown />
                      ) : (
                        <BsChevronRight />
                      )}
                    </button>
                  ) : (
                    '🔵'
                  )}
                  {getValue()}
                </div>
              );
            }
          };
        }

        return col;
      });

    return injectExpandArrowToFirstLeaf(columns);
  }, [columns, isTree]);

  const [columnVisibility, setColumnVisibility] = useState({});
  const [showOptions, setShowOptions] = useState(false);

  const table = useReactTable({
    data: dataList,
    columns: columnsList,
    defaultColumn: {
      minSize: 50,
      // size: 150, ***** optional default size *****
      maxSize: 400
    },
    state: {
      columnVisibility
    },
    onColumnVisibilityChange: setColumnVisibility,
    columnResizeMode: 'onChange',
    columnResizeDirection: 'ltr',
    getSubRows: (row) => (isTree && childrenKey ? row?.[childrenKey] : null),
    getRowCanExpand: () => true,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    getSortedRowModel: getSortedRowModel(),
    debugTable: true,
    debugHeaders: true,
    debugColumns: true
  });

  const getColumnLabel = (column) => {
    const header = column?.columnDef?.header ?? column?.header;

    // If it's a function (e.g. header: () => "Name"), try to call it safely
    if (typeof header === 'function') {
      try {
        return header(); // safe for static header
      } catch {
        return column?.id?.toUpperCase() ?? 'Unknown'; // fallback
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

  // const expandAll = () => {
  //   table?.toggleAllRowsExpanded(true);
  // };

  const toggleWrapperRef = useRef(null);
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        toggleWrapperRef.current &&
        !toggleWrapperRef.current.contains(event.target)
      ) {
        setShowOptions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const SortingIconRenderer = ({ icon }) => {
    return (
      <span style={{ cursor: 'pointer' }} className="ms-2">
        {icon}
      </span>
    );
  };

  return (
    <div>
      {/*  ************* column visibility ************* */}
      {isColVisibility && (
        <div
          ref={toggleWrapperRef}
          className="column-toggle-wrapper position-relative">
          <button
            onClick={() => setShowOptions((prev) => !prev)}
            className="btn btn-success shadow sharp me-1">
            <AiOutlineColumnWidth className="fs-3" />
          </button>

          <div className={`column-toggle-panel ${showOptions ? 'show' : ''}`}>
            <div className="px-1 border-bottom border-black">
              <label className="d-flex align-items-center gap-2">
                <input
                  type="checkbox"
                  className="form-check-input"
                  checked={table.getIsAllColumnsVisible()}
                  onChange={table.getToggleAllColumnsVisibilityHandler()}
                />
                Toggle All
              </label>
            </div>
            {table.getAllLeafColumns().map((column) => (
              <div key={column.id} className="px-1">
                <label className="d-flex align-items-center gap-2">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={column.getIsVisible()}
                    onChange={column.getToggleVisibilityHandler()}
                  />
                  {column.getContext
                    ? flexRender(column.columnDef.header, column.getContext())
                    : getColumnLabel(column)}
                </label>
              </div>
            ))}
          </div>
        </div>
      )}
      {/*  ************* column visibility ************* */}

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
                    {header.isPlaceholder ? null : (
                      // flexRender(
                      //     header.column.columnDef.header,
                      //     header.getContext()
                      //   )

                      <div
                        // className={
                        //   header.column.getCanSort()
                        //     ? 'cursor-pointer select-none'
                        //     : ''
                        // }
                        onClick={header.column.getToggleSortingHandler()}
                        title={
                          header.column.getCanSort()
                            ? header.column.getNextSortingOrder() === 'asc'
                              ? 'Sort ascending'
                              : header.column.getNextSortingOrder() === 'desc'
                                ? 'Sort descending'
                                : 'Clear sort'
                            : undefined
                        }>
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                        {header.column.getCanSort() &&
                          ({
                            asc: <SortingIconRenderer icon={<BsArrowUp />} />,
                            desc: <SortingIconRenderer icon={<BsArrowDown />} />
                          }[header.column.getIsSorted()] ?? (
                            <SortingIconRenderer icon={<BsArrowDownUp />} />
                          ))}
                      </div>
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
                {/*-------------- 2nd row is a custom component -------------- */}
                {row.getIsExpanded() && isRenderSubComponent && (
                  <tr>
                    <td colSpan={row.getVisibleCells().length}>
                      {renderSubComponent({ row })}
                    </td>
                  </tr>
                )}
                {/*-------------- 2nd row is a custom component -------------- */}
              </Fragment>
            );
          })}
        </tbody>
      </BTable>
    </div>
  );
};

export default DataTable;

