import { createColumnHelper } from '@tanstack/react-table';
import React from 'react';
import { dateFormatter } from '../../visa-utils/dateFormatter';
import { CustomTourTableClient } from '../../../tour/components/common/CustomTourTableClient';

export const VisaBookingPaymentHistoryTable = ({
  paymentData,
  setRowID = () => {}
}) => {
  const columnHelper = createColumnHelper();
  const { claimGenerationListDataResponse, claimGenerationBookingResponse } =
    paymentData;

  const paymentHistoryActionFn = (row) => {
    return (
      <div className="text-center">
        <button
          className="btn btn-info shadow btn-xs sharp me-1"
          type="button"
          onClick={() => {
            setRowID(row.getValue());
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
      data={claimGenerationListDataResponse}
      title="Payment History List"
    />
  );
};
