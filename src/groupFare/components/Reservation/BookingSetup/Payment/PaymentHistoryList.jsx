import React, { useState } from 'react';
import PermissionWrapper from '../../../../../common/components/AuthorizationComponents/PermissionWrapper';
import useUrlPagination from '../../../../../common/hooks/useUrlPagination';
import { GroupFareComponentCode } from '../../../../../constants/PermissionComponentCode';
import CustomTable from '../../../../../flight/components/Common/TableComponents/SimpleTableBuilder';
import { dateFormatter } from '../../../../../utilities/dateFormatter';
import SendPaymentClaimEmail from './SendPaymentClaimEmail';

const PaymentHistoryList = ({ paymentHistory, paymentHistoryLoading }) => {
  const { page, size } = useUrlPagination();
  const [selectedRow, setSelectedRow] = useState(false);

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
      field: 'paymentGatewayName'
    },
    {
      field: 'transactionReferenceNumber',
      headerName: 'Reference Number'
    },
    {
      field: 'remarks'
    },
    {
      field: 'actions',
      headerName: 'Action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row, index }) => {
        return (
          index === 0 && (
            <div className="d-flex gap-1 justify-content-center">
              <PermissionWrapper
                componentCode={GroupFareComponentCode.GFPaymentClaimAddEmail}>
                <button
                  className="btn btn-warning shadow btn-xs sharp"
                  title="Send Email"
                  onClick={() => setSelectedRow(row)}>
                  <i className="fas fa-envelope"></i>
                </button>
              </PermissionWrapper>
            </div>
          )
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
