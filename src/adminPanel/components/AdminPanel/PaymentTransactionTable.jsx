import React, { useState } from 'react';
import Swal from 'sweetalert2';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import { AdminComponentCode } from '../../../constants/PermissionComponentCode';
import CustomTable from '../../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import copyToClipboard from '../../../flight/helpers/copyToClipboard';
import { tansactionConfirmation } from '../../../flight/helpers/swalConfirmations';
import { prettyDateTime } from '../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../utilities/helperUtils';
import useAdminPanelUpdate from '../../hooks/useAdminPanelUpdate';

const PaymentTransactionTable = ({
  data,
  dataLoading,
  page,
  size,
  refetch
}) => {
  const [transactionIdForRetry, setTransactionIdForRetry] = useState(null);

  // Table Columns
  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'bookingCode',
      headerName: <>Booking Id</>
    },
    {
      field: 'serviceName'
    },

    {
      field: 'transactionDate',
      renderCell: ({ value }) => prettyDateTime(value)
    },
    {
      field: 'transactionNumber'
    },

    { field: 'voucherTypeCode', headerName: <>Voucher Code</> },
    { field: 'voucherTypeName', headerName: <>Voucher Name</> },
    { field: 'createdByUserName', headerName: <>Posted By</> },
    {
      field: 'createdDate',
      headerName: <>Posted Date</>,
      renderCell: ({ value }) => prettyDateTime(value)
    },
    {
      field: 'requestBody',
      renderCell: ({ value }) => {
        return value ? (
          <div className="d-flex gap-2 align-items-center">
            <span>{value ? value?.slice(0, 12) + '...' : 'N/A'}</span>
            <button
              title="Click to copy"
              onClick={() => copyToClipboard(value)}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fa-solid fa-copy"></i>
            </button>
          </div>
        ) : (
          <span>N/A</span>
        );
      }
    },
    {
      field: 'responseBody',
      renderCell: ({ value }) => {
        return value ? (
          <div className="d-flex gap-2 align-items-center">
            <span>{value ? value?.slice(0, 12) + '...' : 'N/A'}</span>
            <button
              title="Click to copy"
              onClick={() => copyToClipboard(value)}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fa-solid fa-copy"></i>
            </button>
          </div>
        ) : (
          <span>N/A</span>
        );
      }
    },

    {
      field: 'status',
      headerName: <>status</>,
      renderCell: ({ row }) => {
        return (
          <div className="d-flex align-items-center">
            <i
              className={`fa fa-circle ${
                row?.transactionNumber ? 'text-success' : 'text-warning'
              } me-1`}
            />
            {convertToTitleCase(row?.status)}
          </div>
        );
      }
    },
    {
      field: 'remarks',
      headerName: <>Remarks</>
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              className="btn btn-primary shadow btn-xs sharp me-1"
              title="Retry transaction"
              disabled={row?.transactionNumber}
              onClick={() =>
                paymentTransactionHandler(row?.transactionRequestId)
              }>
              <i className="fa-solid fa-rotate-right"></i>
            </button>
          </PermissionWrapper>
        </div>
      )
    }
  ];

  // Mutation
  const { mutate: paymentTransactionMutate } = useAdminPanelUpdate({
    endpoint: `/api/Accounting/AccountingTransactionPostingRetry`,
    idempotencyKey: transactionIdForRetry,
    onSuccess: () => {
      Swal.fire({
        title: 'Successful!',
        text: 'This transaction has been posted.',
        icon: 'success'
      });
    },
    onSettled: () => {
      setTransactionIdForRetry(null);
      refetch();
    }
  });

  // Handler
  const paymentTransactionHandler = (transactionRequestId) => {
    if (transactionRequestId) {
      setTransactionIdForRetry(transactionRequestId);
      tansactionConfirmation().then((result) => {
        if (result.isConfirmed) {
          paymentTransactionMutate({ transactionRequestId });
        } else {
          setTransactionIdForRetry(null);
        }
      });
    }
  };

  return (
    <div className="table-container">
      <CustomTable
        columns={columns}
        data={data?.data}
        tableLoading={dataLoading}
      />
      <TablePagination
        totalPages={data?.totalPages}
        totalRecords={data?.totalRecords}
      />
    </div>
  );
};

export default PaymentTransactionTable;
