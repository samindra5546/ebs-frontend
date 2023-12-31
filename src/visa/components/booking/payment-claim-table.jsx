import {
  createColumnHelper,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable
} from '@tanstack/react-table';
import React, { useState } from 'react';
import { Table } from 'react-bootstrap';
import TableLoaderSkeleton from '../../../tour/components/common/table/TableLoaderSkeleton';
import TableEmptyMessage from '../../../tour/components/common/table/TableEmptyMessage';
import { toast } from 'react-toastify';

export const VisaBookingPaymentClaimTable = ({
  tableData,
  claimAmount,
  setClaimAmount,
  claimAmountError,
  setClaimAmountError,
  clientPaymentFetchLoading
}) => {
  const [filtering, setFiltering] = React.useState('');

  const columnHelper = createColumnHelper();
  const claimActionFn = (tableInstance) => {
    return (
      <input
        className="form-control"
        type="number"
        value={claimAmount}
        onChange={(e) => {
          setClaimAmount && setClaimAmount(e.target.value);
        }}
      />
    );
  };

  const ClaimColumns = [
    columnHelper.accessor('netServiceAmountAfterDiscBooking', {
      header: () => <span>Total Service Amount</span>
    }),
    columnHelper.accessor('totalPaid', {
      header: () => <span>Total Paid</span>
    }),
    columnHelper.accessor('totalDue', {
      header: () => <span>Total Due</span>
    }),
    columnHelper.accessor('claimAmount', {
      header: () => <span>Claim Amount</span>,
      cell: claimActionFn
    })
  ];

  const tableInstance = useReactTable({
    data: [tableData] || [],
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
    <div className="mt-3">
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: '3%' }}>
              SL
            </th>
            <th scope="col" style={{ width: '24%' }}>
              Total Service Amount
            </th>
            <th scope="col" style={{ width: '24%' }}>
              Total Paid
            </th>
            <th scope="col" style={{ width: '24%' }}>
              Total Due
            </th>
            <th scope="col" className="text-center" style={{ width: '24%' }}>
              Claim Amount
            </th>
          </tr>
        </thead>

        {clientPaymentFetchLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {![tableData]?.length ? (
              <TableEmptyMessage />
            ) : (
              [tableData]?.map((item, idx) => {
                const {
                  netServiceAmountAfterDiscBooking,
                  totalPaid,
                  totalDue
                } = item;
                return (
                  <tr key={idx}>
                    <th className="text-center">
                      {(page - 1) * size + (idx + 1)}
                    </th>
                    <td>{netServiceAmountAfterDiscBooking}</td>
                    <td>{totalPaid}</td>
                    <td>{totalDue}</td>
                    <td>
                      <input
                        className="form-control"
                        type="number"
                        min={0}
                        max={totalDue}
                        placeholder="Enter Claim Amount"
                        value={claimAmount}
                        onChange={(e) => {
                          const amount = e.target.value;
                          setClaimAmountError(
                            amount > totalDue
                              ? 'Claim amount must be less than or equal to total due'
                              : Number(amount) == 0
                              ? 'Claim amount must be a positive number'
                              : ''
                          );
                          setClaimAmount(amount);
                        }}
                      />
                      {claimAmountError && (
                        <p className="text-danger m-0">{claimAmountError}</p>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        )}
      </Table>
    </div>
  );
};

