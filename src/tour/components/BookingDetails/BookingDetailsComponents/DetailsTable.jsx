import {
  flexRender,
  getCoreRowModel,
  useReactTable
} from '@tanstack/react-table';
import React from 'react';
import { CommonTitle } from './CommonTitle';
import './DetailsTable.css';

/**
 * @component
 * @param {Object} props - Component props
 * @param {String} props.title - Title of the table
 * @param {String} props.label - Title of the table
 * @param {Array} props.data - Data for the table
 * @param {Array} props.columns - Columns for the table
 * @param {'regular' | 'compressed' | 'advanced'} [props.theme=regular] - Visual theme for the table
 * @param {Boolean} [props.hasBackgroundImage=false] - If the table will have the world background image
 * @returns {JSX.Element}
 */
export const DetailsTable = ({
  title,
  label,
  data,
  columns,
  theme = 'compressed',
  hasBackgroundImage = false
}) => {
  const tableInstance = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel()
  });

  /**
   * @param {Number} index
   * @returns {String}
   */
  function tbodySpacing(index) {
    if (theme === 'regular') {
      // return 'p-2';
      return 'px-3 py-0 pb-2' + (index === 0 ? ' pt-2' : '');
    } else if (theme === 'compressed') {
      return 'p-0';
    } else {
      return 'p-4';
    }
  }

  function manipulateCellValue(value) {
    if (typeof value === 'number') {
      return Number(value).toLocaleString();
    } else {
      // For html value, return as it is
      return value;
    }
  }

  const TableHeader = () => (
    <thead>
      {tableInstance.getHeaderGroups().map((headerGroup) => (
        <tr key={headerGroup.id}>
          {headerGroup.headers.map((header, index) => (
            <th
              style={{
                whiteSpace: 'break-spaces',
                ...(label && index === 0 ? { width: '22.4%' } : {}),
                borderRight: index === 0 ? '2px solid #CED4DAFF' : ''
              }}
              {...(!label ? { colSpan: header.colSpan } : {})}
              className={`text-dark invoice-fw-medium p-2 px-3 ${index === 0 ? (label ? '' : 'col-3') : 'text-center'} ${theme === 'advanced' ? 'bg-light' : ''}`}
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
    <tbody
      className={`invoice-font-sm ${hasBackgroundImage ? 'with-background-image' : ''}`}>
      {tableInstance.getRowModel().rows?.map((row, index, arr) => (
        <tr
          key={index}
          className={
            theme === 'advanced' && index === arr.length - 1
              ? 'bg-primary-light'
              : ''
          }>
          {row.getVisibleCells().map((cell, idx) => (
            <td
              style={{
                whiteSpace: 'break-spaces',
                borderRight: idx === 0 ? '2px solid #CED4DAFF' : ''
              }}
              key={idx}
              className={`${typeof cell.getValue() === 'number' ? (cell.getValue() < 0 ? 'text-danger' : 'text-dark') : 'text-dark'} ${tbodySpacing(index)} ${idx === 0 ? '' : 'text-center'}`}>
              {/* {flexRender(cell.column.columnDef.cell, cell.getContext())} */}
              {manipulateCellValue(
                flexRender(
                  cell.column.columnDef.cell,
                  cell.getContext()
                ).props.getValue()
              )}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );

  return (
    <div className="break-avoid no-break-in-print-mode mx-4">
      <CommonTitle title={title} hasExtraMargin />

      <div
        className={`ticket-card-container break-avoid ${label ? 'd-flex' : ''}`}>
        {label && (
          <div className="invoice-table-label d-flex align-items-center bg-light invoice-fw-medium text-dark">
            <div className="invoice-table-label-text">{label}</div>
          </div>
        )}

        <table className="custom-ticket-table table table-sm table-borderless">
          <TableHeader />
          <TableBody />
        </table>
      </div>
    </div>
  );
};
