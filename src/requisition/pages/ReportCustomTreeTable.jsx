import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table';
import React, { memo, useMemo, useState } from 'react';
import { Table } from 'react-bootstrap';
import { BsChevronDown, BsChevronRight } from 'react-icons/bs';

const ReportCustomTreeTable = ({
  columns,
  data,
  totalCr = null,
  totalDr = null,
  summaryText = null
}) => {
  const [expanded, setExpanded] = useState({});

  // columns
  const columnList = useMemo(
    () =>
      columns?.length
        ? columns?.map((column, index) => {
            let newColumnList = { ...column };
            if (index === 0) {
              return {
                id: 'headerOfCustomTable' + column?.accessorKey,
                accessorKey: column?.accessorKey,
                header: ({ table }) => (
                  <>
                    <button
                      {...{
                        onClick: table.getToggleAllRowsExpandedHandler(),
                        style: {
                          cursor: 'pointer',
                          border: 'none',
                          background: 'none'
                        }
                      }}>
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
                      paddingLeft: `${row.depth * 1}rem`
                    }}>
                    <>
                      {row.getCanExpand() ? (
                        <button
                          {...{
                            onClick: row.getToggleExpandedHandler(),
                            style: {
                              cursor: 'pointer',
                              border: 'none',
                              background: 'none'
                            }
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
                    </>
                  </div>
                )
              };
            }
            return newColumnList;
          })
        : [],
    [columns]
  );
  const [sorting, setSorting] = useState([]);

  // data
  const dataList = useMemo(() => data, [data]);

  const table = useReactTable({
    data: dataList ?? [],
    columns: columnList ?? [],
    state: {
      expanded,
      sorting: sorting
      //   globalFilter,
      //   columnFilters
    },
    onSortingChange: setSorting,
    manualPagination: true,
    onExpandedChange: setExpanded,
    getSortedRowModel: getSortedRowModel(),
    // onGlobalFilterChange: setGlobalFilter,
    // onColumnFiltersChange: setColumnFilters,
    // enableFilters: true,
    // enableColumnFilters: true,
    // globalFilterFn: fuzzyFilter,
    // filterFns: {
    //   myCustomFilter: (rows, columnIds, filterValue) => {
    //     // return the filtered rows
    //     console.log({ rows, columnIds, filterValue });
    //   },
    // },
    // globalFilterFn: (row, columnId, filterValue) => {
    //   return searchValueExists(row?.original, filterValue);
    // },

    // getPaginationRowModel: getPaginationRowModel(),
    getSubRows: (row) => row.subTrees,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    debugTable: true,
    debugHeaders: true,
    debugColumns: false
  });

  // selected row style function
  //   const fnSelectedRowStyle = ({ cellValue }) => {
  //     // background colors
  //     const DEFAULT_BG = {
  //       background: 'white',
  //       color: 'black'
  //     };

  //     const SELECTED_BG = {
  //       background: 'rgba(244, 244, 20, 0.4)',
  //       color: 'black'
  //     };

  //     const filteredColumnsArray = columnFilters?.map((item) => item.value);

  //     // format td value
  //     let formattedCellValue = '';

  //     if (cellValue || cellValue === false) {
  //       formattedCellValue = cellValue.toString().toLowerCase();
  //     }

  //     // set background colors on filtered values
  //     if (formattedCellValue?.length !== 0) {
  //       if (globalFilter) {
  //         if (formattedCellValue?.includes(globalFilter)) {
  //           return SELECTED_BG;
  //         } else {
  //           return DEFAULT_BG;
  //         }
  //       } else if (filteredColumnsArray?.length > 0) {
  //         for (let i = 0; i <= filteredColumnsArray?.length; i++) {
  //           if (formattedCellValue?.includes(filteredColumnsArray[i])) {
  //             return SELECTED_BG;
  //           }
  //         }
  //       } else {
  //         return DEFAULT_BG;
  //       }
  //     } else {
  //       return DEFAULT_BG;
  //     }
  //   };

  // headers 1st item style
  const fnFirstColStyle = (index) => {
    if (index === 0) {
      return {
        width: '10px'
      };
    }
  };

  return (
    <div>
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header, headerIndex) => {
                const isLastTwoColumns =
                  headerIndex >= headerGroup.headers.length - 2;
                return (
                  <th
                    key={header.id}
                    colSpan={header.colSpan}
                    style={fnFirstColStyle(headerIndex)}
                    className={isLastTwoColumns ? 'text-end' : ''}>
                    {header.isPlaceholder ? null : (
                      <div>
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                        {
                          { asc: '🔼', desc: '🔽' }[
                            header.column.getIsSorted() ?? null
                          ]
                        }
                        {/* {header.column.getCanFilter() &&
                        header.index !== 0 &&
                        showColumnFilters ? (
                          <div>
                            <Filter
                              setExpandedAllRow={setExpanded}
                              column={header.column}
                              table={table}
                            />
                          </div>
                        ) : null} */}
                      </div>
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>

        <tbody>
          <>
            {table.getRowModel().rows && table.getRowModel().rows.length > 0 ? (
              <>
                {table.getRowModel().rows.map((row) => {
                  return (
                    <tr
                      key={row.id}
                      className={
                        row.original?.isParent.toUpperCase() === 'P'
                          ? 'fw-bold'
                          : ''
                      }>
                      {row.getVisibleCells().map((cell, index) => {
                        const isLastTwoColumns =
                          index >= row.getVisibleCells().length - 2;
                        return (
                          <td
                            key={cell.id}
                            className={isLastTwoColumns ? 'text-end' : ''}>
                            <span
                              className="d-inline-block"
                              //   style={fnSelectedRowStyle({
                              //     cellValue: cell.getValue(cell.column.id)
                              //   })}
                            >
                              {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext()
                              )}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
                {summaryText && (
                  <tr className="text-center">
                    <td colSpan="2" className="fw-bold text-end">
                      {summaryText}
                    </td>
                    <td className="fw-bold text-end">{totalDr}</td>
                    <td className="fw-bold text-end">{totalCr}</td>
                  </tr>
                )}
              </>
            ) : (
              <tr className="text-center">
                <td colSpan="4" className="text-center text-danger">
                  Sorry! No Data Found.
                </td>
              </tr>
            )}
          </>
        </tbody>
      </Table>
    </div>
  );
};

export default memo(ReportCustomTreeTable);

