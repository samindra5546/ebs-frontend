import React, { useRef, useState } from 'react'
import {
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    useReactTable,
    createColumnHelper
  } from '@tanstack/react-table';
import { Table } from 'react-bootstrap';

export const ClaimTable = ({tableData, claimAmount, setClaimAmount}) => {

  const columnHelper = createColumnHelper();

    const claimActionFn = (tableInstance) => {
        return (
            <input
                className="form-control"
                type="text"
                value={claimAmount}
                onChange={e => {
                    setClaimAmount && setClaimAmount(e.target.value)
                }}
            />
        );
      };

    const ClaimColumns = [
        columnHelper.accessor('totalServiceAmount', {
            header: () => <span>Total Service Amount</span>
        }),
        columnHelper.accessor('totalPaid', {
            header: () => <span>Total Paid</span>,
        }),
        columnHelper.accessor('totalDue', {
            header: () => <span>Total Due</span>
        }),
        columnHelper.accessor('claimAmount', {
            header: () => <span>Claim Amount</span>,
            cell: claimActionFn
        })
    ];

    const [filtering, setFiltering] = React.useState('');
    const tableInstance = useReactTable({
        data: tableData || [],
        columns: ClaimColumns,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        state: {
            globalFilter: filtering
        },
        onGlobalFilterChanged: setFiltering
    });
    const size = tableInstance?.options.state.pagination.pageSize;
    const page = tableInstance?.options.state.pagination.pageIndex + 1;

  return (
    <div className='mt-3'>
        <Table
            responsive
            className="primary-table-bordered table-bordered">
            <thead className="thead-primary">
                {tableInstance.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                    <th
                    scope="col"
                    className="text-center"
                    style={{ width: '3%' }}>
                    SL
                    </th>
                    {headerGroup.headers.map((header) => (
                    <th
                        colSpan={header.colSpan}
                        className="sticky-col-right"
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
            <tbody>
                {tableInstance.getRowModel().rows?.map((row, idx) => (
                <tr key={idx}>
                    <td className="text-center">
                    {(page - 1) * size + (idx + 1)}
                    </td>
                    {row.getVisibleCells().map((cell, idx) => (
                    <td className="sticky-col-right" key={idx}>
                        {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                        )}
                    </td>
                    ))}
                </tr>
                ))}
            </tbody>
        </Table>

        {/* <TourTablePaginationClient
            tableInstance={tableInstance}
            dataLength={tableData?.length ?? 0}
        /> */}
    </div>
  )
}
