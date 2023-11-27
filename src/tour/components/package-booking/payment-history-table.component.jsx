import { createColumnHelper } from '@tanstack/react-table';
import React from 'react';
import { CustomTourTableClient } from '../common/CustomTourTableClient';
import { dateFormatter } from '../../tour-utils/dateFormatter';

export const PaymentHistoryTable = ({ tableData, setShowModal }) => {
  const columnHelper = createColumnHelper();

  const paymentHistoryActionFn = (tableInstance) => {
    return (
      <div className="text-center">
        <button
          className="btn btn-info shadow btn-xs sharp me-1"
          onClick={() => {
            setShowModal && setShowModal(true);
          }}>
          <i className="fas fa-envelope"></i>
        </button>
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
      header: () => <span className="d-block text-center">Action</span>,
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

