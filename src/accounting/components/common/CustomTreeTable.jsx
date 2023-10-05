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
// export function makeData(...lens) {
//   const makeDataLevel = (depth = 0) => {
//     const len = lens[depth]
//     return range(len).map((d) => {
//       return {
//         ...newPerson(),
//         subRows: lens[depth + 1] ? makeDataLevel(depth + 1) : undefined,
//       }
//     })
//   }

//   return makeDataLevel()
// }

// const range = (len) => {
//   const arr = []
//   for (let i = 0; i < len; i++) {
//     arr.push(i)
//   }
//   return arr
// }
// const newPerson = () => {
//   return {
//     firstName: faker.name.firstName(),
//     lastName: faker.name.lastName(),
//     age: faker.datatype.number(40),
//     visits: faker.datatype.number(100),
//     progress: faker.datatype.number(100),
//     status: faker.helpers.shuffle(['relationship', 'complicated', 'single'])[0],
//   }
// }
function CustomTreeTable({ columns, data, enableGlobalFilter = true }) {
  const [globalFilter, setGlobalFilter] = useState("");
  // const columnList = useMemo(
  //     () => columns?.map(column) => ({
  //       accessorKey: column?.key,
  //       // header: () => <span>{column?.label}</span>
  //     })
  //     ,
  //     [columns]
  // )
  const columnList = useMemo(
    () =>
      columns?.length
        ? columns?.map((column, index) => {
            let newcolumnList = { ...column };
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
            return newcolumnList;
          })
        : [],
    [columns],
  );

  const dataList = useMemo(() => data, [data]);

  const [expanded, setExpanded] = useState({});

  const searchValueExists = (obj, value) => {
    for (const key in obj) {
      if (typeof obj[key] === "object" && obj[key] !== null) {
        if (searchValueExists(obj[key], value)) {
          return true;
        }
      } else if (Array.isArray(obj[key])) {
        // If it's an array, search within the array's objects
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

  const table = useReactTable({
    data: dataList ?? [],
    columns: columnList ?? [],
    state: {
      expanded,
      globalFilter,
    },
    manualPagination: true,
    onExpandedChange: setExpanded,
    getSubRows: (row) => row.chartOfAccountTrees,
    getCoreRowModel: getCoreRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    // globalFilterFn: fuzzyFilter,
    globalFilterFn: (row, columnId, filterValue) => {
      return searchValueExists(row?.original, filterValue);

      // return row?.original?.toLowerCase().includes(filterValue.toLowerCase())
    },
    // getPaginationRowModel: getPaginationRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    debugTable: true,
    debugHeaders: true,
    debugColumns: false,
  });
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
                value={globalFilter ?? ""}
                onChange={(event) => setGlobalFilter(event.target.value)}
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
                      </div>
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => {
            return (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => {
                  return (
                    <td key={cell.id}>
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

function Filter({ column, table }) {
  const firstValue = table
    .getPreFilteredRowModel()
    .flatRows[0]?.getValue(column.id);

  const columnFilterValue = column.getFilterValue();

  return typeof firstValue === "number" ? (
    <div className="flex space-x-2">
      <input
        type="number"
        value={columnFilterValue?.[0] ?? ""}
        onChange={(e) =>
          column.setFilterValue((old) => [e.target.value, old?.[1]])
        }
        placeholder={`Min`}
        className="w-24 border shadow rounded"
      />
      <input
        type="number"
        value={columnFilterValue?.[1] ?? ""}
        onChange={(e) =>
          column.setFilterValue((old) => [old?.[0], e.target.value])
        }
        placeholder={`Max`}
        className="w-24 border shadow rounded"
      />
    </div>
  ) : (
    <input
      type="text"
      value={columnFilterValue ?? ""}
      onChange={(e) => column.setFilterValue(e.target.value)}
      placeholder={`Search...`}
      className="w-36 border shadow rounded"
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
export default memo(CustomTreeTable);
