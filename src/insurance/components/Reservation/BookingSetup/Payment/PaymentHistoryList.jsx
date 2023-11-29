import React, { useState } from 'react';
import CustomTable from '../../../../../flight/components/Common/TableComponents/CustomTable';
import { dateFormatter } from '../../../../../utilities/dateFormatter';
import SendPaymentClaimEmail from './SendPaymentClaimEmail';

const dataArray = [
  {
    bookingId: 'B001',
    claimDate: '2023-01-15',
    paymentDate: '2023-02-01',
    paymentSource: 'Credit Card',
    reference: 'REF001',
    claimAmount: 1500.0,
    paymentAmount: 1200.0,
    remarks: 'Processed successfully'
  },
  {
    bookingId: 'B002',
    claimDate: '2023-02-20',
    paymentDate: '2023-03-05',
    paymentSource: 'Bank Transfer',
    reference: 'REF002',
    claimAmount: 2000.0,
    paymentAmount: 1800.0,
    remarks: 'Pending verification'
  },
  {
    bookingId: 'B003',
    claimDate: '2023-03-10',
    paymentDate: '2023-03-25',
    paymentSource: 'PayPal',
    reference: 'REF003',
    claimAmount: 1200.0,
    paymentAmount: 1000.0,
    remarks: 'Rejected due to incomplete information'
  },
  {
    bookingId: 'B004',
    claimDate: '2023-04-05',
    paymentDate: '2023-04-20',
    paymentSource: 'Cheque',
    reference: 'REF004',
    claimAmount: 1800.0,
    paymentAmount: 1600.0,
    remarks: 'Under review'
  },
  {
    bookingId: 'B005',
    claimDate: '2023-05-15',
    paymentDate: '2023-06-01',
    paymentSource: 'Debit Card',
    reference: 'REF005',
    claimAmount: 2500.0,
    paymentAmount: 2200.0,
    remarks: 'Approved and processed'
  }
];

const PaymentHistoryList = () => {
  const [showSendEmailModal, setShowSendEmailModal] = useState(false);

  const tableColumns = [
    {
      field: 'bookingId',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold'
      //   renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'claimDate',
      renderCell: ({ value }) => dateFormatter(value, true)
    },
    {
      field: 'paymentDate',
      renderCell: ({ value }) => dateFormatter(value, true)
    },
    {
      field: 'paymentSource'
    },
    {
      field: 'reference'
    },
    {
      field: 'claimAmount'
    },
    {
      field: 'paymentAmount'
    },
    {
      field: 'remarks'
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
              onClick={() => setShowSendEmailModal(true)}>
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
        <h4 className="card-title">Insurance Payment History List</h4>
      </div>
      <div className="card-body">
        <div className="table-container">
          <CustomTable
            columns={tableColumns}
            data={dataArray}
            // tableLoading={allInquiriesLoading}
          />
        </div>
      </div>

      {showSendEmailModal && (
        <SendPaymentClaimEmail
          open={true}
          handleClose={() => setShowSendEmailModal(false)}
        />
      )}
    </div>
  );
};

export default PaymentHistoryList;
