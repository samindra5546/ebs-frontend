import {
  getExpandedRowModel,
  useReactTable,
  getCoreRowModel,
  flexRender,
  getSortedRowModel,
  getFilteredRowModel
  //   ColumnDef,
  //   ColumnResizeMode,
  //   ColumnResizeDirection,
} from '@tanstack/react-table';
import React, { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import './DataTable.css';

import { Table as BTable, Button } from 'react-bootstrap';
import {
  AiOutlineClose,
  AiOutlineFilter,
  AiOutlineSetting
} from 'react-icons/ai';
import {
  BsChevronDown,
  BsChevronRight,
  BsArrowDown,
  BsArrowUp,
  BsArrowDownUp
} from 'react-icons/bs';
import TableLoaderSkeleton from './TableLoaderSkeleton';

const DataTable = ({
  data = [],
  columns = [],
  debounceTime = 500,
  isLoading = false,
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
  const [expanded, setExpanded] = useState(false);

  const [columnFilters, setColumnFilters] = useState([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [isColFilter, setIsColFilter] = useState(false);

  const table = useReactTable({
    data: dataList,
    columns: columnsList,
    defaultColumn: {
      minSize: 50,
      // size: 150, ***** optional default size *****
      maxSize: 400
    },
    state: {
      expanded,
      columnVisibility,
      columnFilters,
      globalFilter
    },
    onExpandedChange: setExpanded,
    onGlobalFilterChange: setGlobalFilter,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,

    getSubRows: (row) => (isTree && childrenKey ? row?.[childrenKey] : null),
    // getRowCanExpand: () => true,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),

    globalFilterFn: (row, columnId, filterValue) => {
      return searchValueExists(row?.original, filterValue);
    },
    filterFns: 'includesString',

    enableGlobalFilter: !isColFilter,
    enableColumnFilters: isColFilter,
    columnResizeMode: 'onChange',
    columnResizeDirection: 'ltr',
    debugTable: true,
    debugHeaders: true,
    debugColumns: true
  });

  const searchValueExists = (obj, value) => {
    for (const key in obj) {
      if (typeof obj[key] === 'object' && obj[key] !== null) {
        if (searchValueExists(obj[key], value)) {
          return true;
        }
      } else if (Array.isArray(obj[key])) {
        for (const item of obj[key]) {
          if (searchValueExists(item, value)) {
            return true;
          }
        }
      } else if (
        obj[key] &&
        obj[key].toString().toLowerCase().includes(value.toLowerCase())
      ) {
        return true;
      }
    }
    return false;
  };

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

  // const fnSelectedRowStyle = ({ cellValue }) => {
  //   const DEFAULT_BG = { background: 'none', color: 'black' };
  //   const SELECTED_BG = {
  //     background: 'rgba(244, 244, 20, 0.4)',
  //     color: 'black'
  //   };

  //   const filteredColumnsArray = table
  //     .getFilteredRowModel()
  //     ?.rows?.map((row) => row.original);
  //   console.log(filteredColumnsArray);

  //   // const filteredColumnsArray = columnFilters?.map((item) => item.value);

  //   let formattedCellValue = '';

  //   if (cellValue || cellValue === false) {
  //     formattedCellValue = cellValue.toString().toLowerCase();
  //   }

  //   // set background colors on filtered values
  //   if (formattedCellValue?.length !== 0) {
  //     if (globalFilter) {
  //       if (formattedCellValue?.includes(globalFilter)) {
  //         return SELECTED_BG;
  //       } else {
  //         return DEFAULT_BG;
  //       }
  //     } else if (filteredColumnsArray?.length > 0) {
  //       for (let i = 0; i <= filteredColumnsArray?.length; i++) {
  //         if (formattedCellValue?.includes(filteredColumnsArray[i])) {
  //           return SELECTED_BG;
  //         }
  //       }
  //     } else {
  //       return DEFAULT_BG;
  //     }
  //   } else {
  //     return DEFAULT_BG;
  //   }
  // };

  const fnSelectedRowStyle = ({ cellValue }) => {
    const DEFAULT_BG = { background: 'none', color: 'black' };
    const SELECTED_BG = {
      background: 'rgba(244, 244, 20, 0.4)',
      color: 'black'
    };

    if (cellValue === null || cellValue === undefined) return DEFAULT_BG;

    const formattedCellValue = cellValue.toString().toLowerCase();

    // Highlight if global search matches
    if (globalFilter?.trim()) {
      return formattedCellValue.includes(globalFilter.toLowerCase())
        ? SELECTED_BG
        : DEFAULT_BG;
    }

    // Highlight if column filters match this cell
    if (columnFilters?.length > 0) {
      for (const filter of columnFilters) {
        const filterVal = filter.value?.toString().toLowerCase();
        if (filterVal && formattedCellValue.includes(filterVal)) {
          return SELECTED_BG;
        }
      }
    }

    return DEFAULT_BG;
  };

  const GlobalSearch = React.memo(function GlobalSearch({
    globalFilter,
    setGlobalFilter,
    setExpanded
  }) {
    const [searchTerm, setSearchTerm] = useState(globalFilter ?? '');
    const inputRef = useRef(null);

    const hasRendered = useRef(false);
    useEffect(() => {
      const handler = setTimeout(() => {
        setGlobalFilter(searchTerm);
        if (hasRendered?.current) setExpanded(true);
        hasRendered.current = true;
      }, debounceTime);

      return () => clearTimeout(handler);
    }, [searchTerm, setGlobalFilter, setExpanded]);

    useEffect(() => {
      inputRef.current?.focus();
    }, []);

    return (
      <div
        style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <input
          ref={inputRef}
          style={{ color: 'black', paddingRight: '25px' }}
          type="text"
          value={searchTerm}
          placeholder="Search all columns..."
          onChange={(e) => setSearchTerm(e.target.value)}
          className="form-control"
        />
        {searchTerm && (
          <AiOutlineClose
            onClick={() => {
              setSearchTerm('');
              setGlobalFilter('');
            }}
            style={{ position: 'absolute', right: '8px', cursor: 'pointer' }}
          />
        )}
      </div>
    );
  });

  const ColumnSearch = ({ column, setExpanded }) => {
    const [rawInput, setRawInput] = useState(column.getFilterValue() ?? '');
    // const columnFilterValue = column.getFilterValue();

    // useEffect(() => {
    //   setRawInput(columnFilterValue || '');
    // }, [columnFilterValue]);

    const handleClear = () => {
      setRawInput('');
      column.setFilterValue('');
      // setExpanded(true);
    };

    return (
      <div
        style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <input
          style={{ color: 'black', paddingRight: '25px' }}
          type="text"
          value={rawInput}
          onChange={(e) => {
            console.log(column);
            console.log(e.target.value);
            // setExpanded(true);
            setRawInput(e.target.value);
            // column.setFilterValue(e.target.value.trim() || '');
          }}
          placeholder="Search..."
          className="form-control"
        />
        {rawInput && (
          <AiOutlineClose
            onClick={handleClear}
            style={{
              position: 'absolute',
              right: '8px',
              cursor: 'pointer'
            }}
          />
        )}
      </div>
    );
  };

  return (
    <div>
      <div className="d-flex w-25 mb-1 gap-2">
        {/*  ************* column visibility ************* */}
        {isColVisibility && (
          <div
            ref={toggleWrapperRef}
            className="column-toggle-wrapper position-relative">
            <button
              onClick={() => setShowOptions((prev) => !prev)}
              className="btn btn-success shadow sharp">
              <AiOutlineSetting className="fs-3" />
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

        <>
          {isColFilter ? (
            <button
              onClick={() => setIsColFilter(false)}
              className="btn btn-danger shadow sharp">
              <AiOutlineClose className="fs-3" />
            </button>
          ) : (
            <button
              onClick={() => setIsColFilter(true)}
              className="btn btn-success shadow sharp">
              <AiOutlineFilter className="fs-3" />
            </button>
          )}
        </>

        {!isColFilter && (
          <GlobalSearch
            globalFilter={globalFilter}
            setGlobalFilter={setGlobalFilter}
            setExpanded={setExpanded}
          />
        )}
      </div>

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
                      <>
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
                              desc: (
                                <SortingIconRenderer icon={<BsArrowDown />} />
                              )
                            }[header.column.getIsSorted()] ?? (
                              <SortingIconRenderer icon={<BsArrowDownUp />} />
                            ))}
                        </div>
                        {header.column.getCanFilter() ? (
                          <ColumnSearch
                            column={header.column}
                            setExpanded={setExpanded}
                          />
                        ) : null}
                      </>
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

        {isLoading ? (
          <TableLoaderSkeleton rowCount={10} />
        ) : (
          <tbody>
            {table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => {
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
                            textAlign:
                              cell.column.columnDef.meta?.align ?? 'left' // render value based on meta alignment
                          }}
                          // {...{
                          //   key: cell.id,
                          //   style: {
                          //     width: cell.column.getSize(),
                          //   },
                          // }}
                        >
                          {/* {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )} */}

                          <span
                            className={`d-inline-block`}
                            style={fnSelectedRowStyle({
                              cellValue: cell.getValue(cell.column.id)
                            })}>
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext()
                            )}
                          </span>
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
              })
            ) : (
              <tr className="text-center">
                <td
                  colSpan={columns.length}
                  className="text-center text-danger">
                  Sorry! No Data Found.
                </td>
              </tr>
            )}
          </tbody>
        )}
      </BTable>
    </div>
  );
};

export default DataTable;

