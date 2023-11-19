import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getFilteredRowModel,
  useReactTable,
} from "@tanstack/react-table";
import React, { memo, useMemo, useState } from "react";
import { Table } from "react-bootstrap";
import { BsChevronDown, BsChevronRight } from "react-icons/bs";

function Filter({ column }) {
  const columnFilterValue = column.getFilterValue();

  return (
    <input
      style={{ color: "black" }}
      type="text"
      value={columnFilterValue ?? ""}
      onChange={(e) => column.setFilterValue(e.target.value ?? "")}
      placeholder={`Search...`}
      className="form-control"
    />
  );
}

function IndeterminateCheckbox({ indeterminate, className = "", ...rest }) {
  const ref = React.useRef(null);

  React.useEffect(() => {
    if (typeof indeterminate === "boolean") {
      ref.current.indeterminate = !rest.checked && indeterminate;
    }
  }, [ref, indeterminate]);

  return (
    <input
      type="checkbox"
      ref={ref}
      className={className + " cursor-pointer"}
      {...rest}
    />
  );
}

function CustomTreeTable({
  columns,
  data,
  enableGlobalFilter = true,
  showColumnFilters = false,
}) {
  // use states
  const [globalFilter, setGlobalFilter] = useState("");
  const [columnFilters, setColumnFilters] = useState([]);
  const [expanded, setExpanded] = useState({});

  // columns
  const columnList = useMemo(
    () =>
      columns?.length
        ? columns?.map((column, index) => {
            let newColumnList = { ...column };
            if (index === 0) {
              return {
                id: "headerOfCustomTable" + column?.accessorKey,
                accessorKey: column?.accessorKey,
                header: ({ table }) => (
                  <>
                    <button
                      {...{
                        onClick: table.getToggleAllRowsExpandedHandler(),
                        style: {
                          cursor: "pointer",
                          border: "none",
                          background: "none",
                        },
                      }}
                    >
                      {table.getIsAllRowsExpanded() ? (
                        <BsChevronDown />
                      ) : (
                        <BsChevronRight />
                      )}
                    </button>
                    {column?.header}
                  </>
                ),
                cell: ({ row, getValue }) => (
                  <div
                    style={{
                      paddingLeft: `${row.depth * 2}rem`,
                    }}
                  >
                    <>
                      {row.getCanExpand() ? (
                        <button
                          {...{
                            onClick: row.getToggleExpandedHandler(),
                            style: {
                              cursor: "pointer",
                              border: "none",
                              background: "none",
                            },
                          }}
                        >
                          {row.getIsExpanded() ? (
                            <BsChevronDown />
                          ) : (
                            <BsChevronRight />
                          )}
                        </button>
                      ) : (
                        "🔵"
                      )}
                      {getValue()}
                    </>
                  </div>
                ),
              };
            }
            return newColumnList;
          })
        : [],
    [columns],
  );

  // data
  const dataList = useMemo(() => data, [data]);

  // react-table config
  const table = useReactTable({
    data: dataList ?? [],
    columns: columnList ?? [],

    state: {
      expanded,
      globalFilter,
      columnFilters,
    },
    manualPagination: true,
    onExpandedChange: setExpanded,
    onGlobalFilterChange: setGlobalFilter,
    onColumnFiltersChange: setColumnFilters,
    enableFilters: true,
    enableColumnFilters: true,
    // globalFilterFn: fuzzyFilter,
    // filterFns: {
    //   myCustomFilter: (rows, columnIds, filterValue) => {
    //     // return the filtered rows
    //     console.log({ rows, columnIds, filterValue });
    //   },
    // },
    globalFilterFn: (row, columnId, filterValue) => {
      return searchValueExists(row?.original, filterValue);
    },

    // getPaginationRowModel: getPaginationRowModel(),
    getSubRows: (row) => row.chartOfAccountTrees,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    debugTable: true,
    debugHeaders: true,
    debugColumns: false,
  });

  // search values
  const searchValueExists = (obj, value) => {
    for (const key in obj) {
      if (typeof obj[key] === "object" && obj[key] !== null) {
        if (searchValueExists(obj[key], value)) {
          // todo : context for founded result
          // console.log("1st step founded!");
          return true;
        }
      } else if (Array.isArray(obj[key])) {
        // If it's an array, search within the array's objects
        for (const item of obj[key]) {
          if (searchValueExists(item, value)) {
            // todo : context for founded result
            // console.log("2nd step founded!");
            return true;
          }
        }
      } else if (
        obj[key] &&
        obj[key].toString().toLowerCase().includes(value.toLowerCase())
      ) {
        // todo : context for founded result
        // console.log("else founded!");
        return true;
      }
    }
    return false;
  };

  // selected row style function
  const fnSelectedRowStyle = ({ cellValue, rowIndex, rowData }) => {
    console.log("fnSelectedRowStyle() called...");
    console.log(rowData);
    // background colors
    const DEFAULT_BG = {
      background: "white",
    };

    const SELECTED_BG = {
      background: "yellow",
    };

    // set background colors on filtered values
    if (globalFilter) {
      console.log("global filter: ", globalFilter);
      //? column filters
      console.log("column filter: ", columnFilters);

      let formattedCellValue = "";

      if (cellValue) {
        formattedCellValue = cellValue.toString().toLowerCase();
      } else {
        formattedCellValue = "";
      }

      //? column filter
      // columns value check
      // const filteredColumnsArray = columnFilters?.map((item) => item.value);

      // console.log("contained arr: ", filteredColumnsArray);
      // const filteredColumnsData = filteredColumnsArray.find((item) => {
      //   console.log("item: ", item, " ft: ", formattedCellValue);
      //   const matched = formattedCellValue.includes(item);
      //   console.log("m: ", matched);
      //   return matched;
      // });

      // if (rowIndex === 0) {
      //   return DEFAULT_BG;
      // } else {

      // || filteredColumns?.includes(formattedCellValue)
      if (formattedCellValue?.includes(globalFilter)) {
        return SELECTED_BG;
      } else {
        globalFilter?.length === 0
          ? console.log("empty: ", globalFilter?.length)
          : console.log("not empty: ", globalFilter?.length);
        return DEFAULT_BG;
      }
      // }
    } else {
      return DEFAULT_BG;
    }
  };

  // side-effects
  // useEffect(() => {}, [globalFilter]);

  // return table layout with data
  return (
    <div className="p-2">
      {enableGlobalFilter && (
        <div className="mb-3">
          <div className="input-group">
            <div className="form-outline">
              <input
                type="search"
                className="form-control"
                placeholder="Search"
                value={globalFilter || ""}
                onChange={(event) => {
                  setGlobalFilter(event.target.value);
                }}
              />
            </div>
          </div>
        </div>
      )}

      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                return (
                  <th key={header.id} colSpan={header.colSpan}>
                    {header.isPlaceholder ? null : (
                      <div>
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                        {header.column.getCanFilter() &&
                        header.index !== 0 &&
                        showColumnFilters ? (
                          <div>
                            <Filter column={header.column} table={table} />
                          </div>
                        ) : null}
                      </div>
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>

        <tbody>
          {table.getRowModel().rows.map((row, index) => {
            return (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => {
                  return (
                    <td
                      key={cell.id}
                      style={fnSelectedRowStyle({
                        cellValue: cell.getValue(cell.column.id),
                        rowIndex: index,
                        rowData: row,
                      })}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </Table>
      {/* <div className="h-2" />
      <div className="flex items-center gap-2">
        <button
          className="border rounded p-1"
          onClick={() => table.setPageIndex(0)}
          disabled={!table.getCanPreviousPage()}
        >
          {'<<'}
        </button>
        <button
          className="border rounded p-1"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          {'<'}
        </button>
        <button
          className="border rounded p-1"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          {'>'}
        </button>
        <button
          className="border rounded p-1"
          onClick={() => table.setPageIndex(table.getPageCount() - 1)}
          disabled={!table.getCanNextPage()}
        >
          {'>>'}
        </button>
        <span className="flex items-center gap-1">
          <div>Page</div>
          <strong>
            {table.getState().pagination.pageIndex + 1} of{' '}
            {table.getPageCount()}
          </strong>
        </span>
        <span className="flex items-center gap-1">
          | Go to page:
          <input
            type="number"
            defaultValue={table.getState().pagination.pageIndex + 1}
            onChange={(e) => {
              const page = e.target.value ? Number(e.target.value) - 1 : 0
              table.setPageIndex(page)
            }}
            className="border p-1 rounded w-16"
          />
        </span>
        <select
          value={table.getState().pagination.pageSize}
          onChange={(e) => {
            table.setPageSize(Number(e.target.value))
          }}
        >
          {[10, 20, 30, 40, 50].map((pageSize) => (
            <option key={pageSize} value={pageSize}>
              Show {pageSize}
            </option>
          ))}
        </select>
      </div>
      <div>{table.getRowModel().rows.length} Rows</div> */}
    </div>
  );
}

export default memo(CustomTreeTable);
