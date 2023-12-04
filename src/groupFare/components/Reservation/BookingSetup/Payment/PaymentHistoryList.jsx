import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import CustomTable from '../../../../../flight/components/Common/TableComponents/CustomTable';
import useUrlPagination from '../../../../../flight/hooks/useUrlPagination';
import { dateFormatter } from '../../../../../utilities/dateFormatter';
import SendPaymentClaimEmail from './SendPaymentClaimEmail';

const PaymentHistoryList = () => {
  const [selectedRow, setSelectedRow] = useState(false);
  const { page, size } = useUrlPagination();
  const { bookingId } = useParams();

  const {
    data: { data: paymentHistory } = [],
    isLoading: paymentHistoryLoading
  } = useQuery([`/api/Booking/GetPaymentHistoryList?BookingId=${bookingId}`], {
    cacheTime: 0
  });

  const tableColumns = [
    {
      field: 'claimId',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'claimDate',
      renderCell: ({ value }) => dateFormatter(value, true)
    },
    {
      field: 'claimAmount'
    },
    {
      field: 'transactionDate',
      renderCell: ({ value }) => dateFormatter(value, true)
    },
    {
      field: 'paymentDate',
      renderCell: ({ value }) => dateFormatter(value, true)
    },
    {
      field: 'paymentAmount'
    },
    {
      field: 'paymentSource'
    },
    {
      field: 'remarks'
    },
    {
      field: 'transactionReferenceNumber',
      headerName: 'Reference Number'
    },
    {
      field: 'action',
      headerName: 'Action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <button
              className="btn btn-warning shadow btn-xs sharp"
              title="Send Email"
              onClick={() => setSelectedRow(row)}>
              <i className="fas fa-envelope"></i>
            </button>
          </div>
        );
      }
    }
  ];

  return (
    <div className="card">
      <div className="card-header">
        <h4 className="card-title">Group Fare Payment History List</h4>
      </div>
      <div className="card-body">
        <div className="table-container">
          <CustomTable
            columns={tableColumns}
            data={paymentHistory}
            tableLoading={paymentHistoryLoading}
          />
        </div>
      </div>

      {!!selectedRow?.claimId && (
        <SendPaymentClaimEmail
          open={true}
          handleClose={() => setSelectedRow(null)}
          paymentHistory={selectedRow}
        />
      )}
    </div>
  );
};

export default PaymentHistoryList;

