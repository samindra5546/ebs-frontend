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
  theme = 'regular',
  hasBackgroundImage = false
}) => {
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
              style={{
                whiteSpace: 'break-spaces',
                // 215px
                ...(label && index === 0 ? { width: '22.4%' } : {})
              }}
              {...(!label ? { colSpan: header.colSpan } : {})}
              className={`text-dark fw-bold p-2 px-3 ${index === 0 ? (label ? 'border-right-dashed' : 'border-right-dashed col-3') : 'text-center'} ${theme === 'advanced' ? 'bg-light' : ''}`}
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
      {...(hasBackgroundImage ? { className: 'with-background-image' } : {})}>
      {tableInstance.getRowModel().rows?.map((row, index, arr) => (
        <tr
          key={index}
          className={
            theme === 'advanced' && index === arr.length - 1
              ? 'bg-primary-light'
              : ''
          }>
          {row.getVisibleCells().map((cell, index) => (
            <td
              style={{ whiteSpace: 'break-spaces' }}
              key={index}
              className={`${theme === 'regular' ? 'p-3' : theme === 'compressed' ? 'p-0' : 'p-4 text-dark'} ${index === 0 ? 'border-right-dashed' : 'text-center'}`}>
              {/* {flexRender(cell.column.columnDef.cell, cell.getContext())} */}
              {flexRender(
                cell.column.columnDef.cell,
                cell.getContext()
              ).props.getValue()}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );

  return (
    <>
      {/* <p className="mb-0 mx-5 fs-4 text-primary" style={{ fontWeight: '500' }}>
        {title}
      </p> */}
      <CommonTitle title={title} hasExtraMargin />

      <div
        className={`ticket-card-container break-avoid ${label ? 'd-flex' : ''}`}>
        {label && (
          <div
            style={{ lineHeight: '100%' }}
            className="d-flex align-items-center bg-light fw-bold text-dark">
            <div style={{ transform: 'rotate(-90deg)', marginTop: '3.5rem' }}>
              {label}
            </div>
          </div>
        )}

        <table className="custom-ticket-table table table-sm table-borderless">
          <TableHeader />
          <TableBody />
        </table>
      </div>
    </>
  );
};

