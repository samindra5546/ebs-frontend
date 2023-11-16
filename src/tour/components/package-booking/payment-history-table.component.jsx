import { dateFormatter } from '$utilities/dateFormatter';
import { createColumnHelper } from '@tanstack/react-table';
import React from 'react';
import { CustomTourTableClient } from '../common/CustomTourTableClient';

export const PaymentHistoryTable = ({ tableData, setShowModal }) => {
  const columnHelper = createColumnHelper();

  const paymentHistoryActionFn = (tableInstance) => {
    return (
      <div
        role="button"
        className="text-primary text-center"
        onClick={() => {
          setShowModal && setShowModal(true);
        }}>
        Email
      </div>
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
      header: () => <span>Remarks</span>
    }),
    columnHelper.accessor('id', {
      header: () => <span>Action</span>,
      cell: paymentHistoryActionFn
    })
  ];

  return (
    <CustomTourTableClient
      columns={PaymentHistoryColumns}
      data={tableData}
      title="Payment History List"
    />
  );
};
