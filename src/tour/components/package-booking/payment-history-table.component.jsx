import { createColumnHelper } from '@tanstack/react-table';
import React from 'react';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import { TableCellLargeText } from '../../../shared/components/table/CustomTableActions';
import { dateFormatter } from '../../../utilities/dateFormatter';

export const PaymentHistoryTable = ({
  tableData,
  setRowID = () => {},
  previewMode,
  isLoading
}) => {
  const columnHelper = createColumnHelper();

  const paymentHistoryActionFn = (row) => {
    return (
      row.getValue() && (
        <div className="text-center">
          <button
            className="btn btn-info shadow btn-xs sharp me-1"
            onClick={() => {
              setRowID(row.getValue());
            }}>
            <i className="fas fa-envelope"></i>
          </button>
        </div>
      )
    );
  };

  const PaymentHistoryColumns = [
    columnHelper.accessor('claimDate', {
      header: () => <span>Claim Date</span>,
      cell: (data) => dateFormatter(data.getValue())
    }),
    columnHelper.accessor('paymentDate', {
      header: () => <span>Payment Date</span>,
      cell: (data) => dateFormatter(data.getValue())
    }),
    columnHelper.accessor('paymentSource', {
      header: () => <span>Payment Source</span>
    }),
    columnHelper.accessor('reference', {
      header: () => <span>Reference</span>
    }),
    columnHelper.accessor('claimAmount', {
      header: () => <span>Claim Amount</span>
    }),
    columnHelper.accessor('paymentAmount', {
      header: () => <span>Payment Amount</span>
    }),
    columnHelper.accessor('remarks', {
      header: () => <span>Remarks</span>,
      cell: (row) => <TableCellLargeText cellValue={row.getValue()} />
    }),
    columnHelper.accessor('id', {
      header: () => <span className="d-block text-center">Action</span>,
      cell: (row) => (row.getValue() ? paymentHistoryActionFn(row) : <></>)
    })
    // ...(previewMode
    //   ? []
    //   : [
    //       columnHelper.accessor('id', {
    //         header: () => <span className="d-block text-center">Action</span>,
    //         cell: (row) =>
    //           row.getValue() ? paymentHistoryActionFn(row) : <></>
    //       })
    //     ])
  ];

  return (
    <CustomTable
      columns={PaymentHistoryColumns}
      data={tableData}
      title="Payment History List"
      isLoading={isLoading}
    />
  );
};
