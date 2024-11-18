import React, { useEffect, useMemo, useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  useReactTable
} from '@tanstack/react-table';
import { Table } from 'react-bootstrap';
import { BsChevronRight, BsChevronDown } from 'react-icons/bs';
import amountFormatter from '../../accounting/utils/other-text';

const DemoReportTable = ({
  columns,
  data,
  totalCr = null,
  totalDr = null,
  summaryText = null,
  summaryTextColSpan = 2,
  gtClosingBalance = null,
  gtOpeningBalance = null,
  gtCrAmount = null,
  gtDrAmount = null,
  isLoading,
  actionIcons,
  isActionSticky = true,
  checkPermission = false,
  colSpan = 4,
  isExpandedByDefault = true,
  isTree = true
}) => {
  const [expanded, setExpanded] = useState({});

  const toggleLevelExpansion = (level) => {
    const updatedExpanded = {};
    table.getRowModel().rows.forEach((row) => {
      if (row.depth < level && row.getCanExpand()) {
        updatedExpanded[row.id] = true; // Expand this row
      } else {
        updatedExpanded[row.id] = false; // Collapse this row
      }
    });
    setExpanded(updatedExpanded);
  };

  const columnList = useMemo(() => columns, [columns]);

  const dataList = useMemo(() => data, [data]);

  const table = useReactTable({
    data: dataList ?? [],
    columns: columnList ?? [],
    state: {
      expanded
    },
    manualPagination: true,
    onExpandedChange: setExpanded,
    getSubRows: (row) => row.subTrees,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    debugTable: true,
    debugHeaders: true,
    debugColumns: false
  });

  useEffect(() => {
    if (isExpandedByDefault) {
      toggleLevelExpansion(1);
    }
  }, [data]);

  return (
    <div>
      <div className="mb-3">
        <button
          onClick={() => toggleLevelExpansion(1)}
          className="btn btn-primary me-2">
          Level 1
        </button>
        <button
          onClick={() => toggleLevelExpansion(2)}
          className="btn btn-primary me-2">
          Level 2
        </button>
        <button
          onClick={() => toggleLevelExpansion(Infinity)}
          className="btn btn-primary">
          Level 3
        </button>
      </div>

      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header, headerIndex) => {
                const isTextEnd =
                  headerIndex >=
                  headerGroup.headers.length - (Number(colSpan) - 2);
                return (
                  <th
                    key={header.id}
                    colSpan={header.colSpan}
                    className={isTextEnd ? 'text-end' : ''}>
                    {header.isPlaceholder ? null : (
                      <div>
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                      </div>
                    )}
                  </th>
                );
              })}

              {actionIcons && (
                <th
                  scope="col"
                  className="text-center sticky-col-right"
                  style={{ width: '5%' }}>
                  Action
                </th>
              )}
            </tr>
          ))}
        </thead>
        {isLoading ? (
          <tbody>
            <tr>
              <td colSpan={colSpan}>Loading...</td>
            </tr>
          </tbody>
        ) : (
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className={row.original?.isParent === 'P' ? 'fw-bold' : ''}>
                {row.getVisibleCells().map((cell, index) => (
                  <td key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
                {actionIcons && (
                  <td className="text-center">{/* Add action icons here */}</td>
                )}
              </tr>
            ))}
          </tbody>
        )}
      </Table>
    </div>
  );
};

export default DemoReportTable;

