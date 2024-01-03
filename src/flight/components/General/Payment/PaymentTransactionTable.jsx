import React from 'react';
import Swal from 'sweetalert2';
import {
  dateFormatter,
  timeFormatter
} from '../../../../utilities/dateFormatter';
import copyToClipboard from '../../../helpers/copyToClipboard';
import { convertToTitleCase } from '../../../../utilities/helperUtils';
import useFlightUpdate from '../../../hooks/useFlightUpdate';
import { tansactionConfirmation } from '../../../helpers/swalConfirmations';
import CustomTable from '../../Common/TableComponents/CustomTable';
import TablePagination from '../../Common/TableComponents/TablePagination';

const PaymentTransactionTable = ({
  data,
  dataLoading,
  page,
  size,
  refetch
}) => {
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
      field: 'serviceName',
      headerName: <>Service Name</>
    },

    {
      field: 'transactionDate',
      headerName: <>Transaction Date</>,
      renderCell: ({ value }) => (
        <>
          {dateFormatter(value)} :{timeFormatter(value)}
        </>
      )
    },
    {
      field: 'transactionNumber',
      headerName: <>Transaction Number</>
    },

    { field: 'voucherTypeCode', headerName: <>Voucher Code</> },
    { field: 'voucherTypeName', headerName: <>Voucher Name</> },
    {
      field: 'requestBody',
      headerName: 'Request Body',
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
          'N/A'
        );
      }
    },
    {
      field: 'responseBody',
      headerName: 'Response Body',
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
          'N/A'
        );
      }
    },

    {
      field: 'remarks',
      headerName: <>Remarks</>
    },
    {
      field: 'status',
      headerName: <>status</>,
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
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
      field: 'action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          {!row?.transactionNumber ? (
            <button
              className="btn btn-primary shadow btn-xs sharp me-1"
              title="Retry transaction"
              disabled={row?.transactionNumber}
              onClick={() =>
                paymentTransactionHandler(row?.transactionRequestId)
              }>
              <i className="fa-solid fa-rotate-right"></i>
            </button>
          ) : (
            <button
              className="btn btn-success shadow btn-xs sharp me-1"
              title="Retry transaction"
              disabled>
              <i className="fa-solid fa-check"></i>
            </button>
          )}
        </div>
      )
    }
  ];

  // Mutation
  const { mutate: paymentTransactionMutate } = useFlightUpdate({
    endpoint: `/api/Accounting/AccountingTransactionPostingRetry`,
    onSuccess: () => {
      refetch();
      Swal.fire({
        title: 'Successful!',
        text: 'This transaction has been posted.',
        icon: 'success'
      });
    }
  });

  // Handler
  const paymentTransactionHandler = (transactionRequestId) => {
    if (transactionRequestId) {
      tansactionConfirmation().then((result) => {
        if (result.isConfirmed) {
          paymentTransactionMutate({ transactionRequestId });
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
