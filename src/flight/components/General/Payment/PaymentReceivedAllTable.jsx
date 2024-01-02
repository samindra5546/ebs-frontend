import React from 'react';
import Swal from 'sweetalert2';
import {
  dateFormatter,
  timeFormatter
} from '../../../../utilities/dateFormatter';
import useFlightUpdate from '../../../hooks/useFlightUpdate';
import { emailConfirmation } from '../../../helpers/swalConfirmations';
import CustomTable from '../../Common/TableComponents/CustomTable';
import TablePagination from '../../Common/TableComponents/TablePagination';

const PaymentReceivedAllTable = ({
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
      field: 'requestCode',
      headerName: <>Request Id</>
    },
    {
      field: 'requestDate',
      headerName: <>Request Date</>,
      renderCell: ({ value }) => (
        <>
          {dateFormatter(value)} :{timeFormatter(value)}
        </>
      )
    },

    {
      field: 'serviceName',
      headerName: <>Service Name</>
    },
    {
      field: 'customerName',
      headerName: <>Customer Name</>
    },
    {
      field: 'phone',
      headerName: <>Booking Contact No </>
    },
    {
      field: 'bookingDate',
      headerName: <>Booking Date</>,
      renderCell: ({ value }) => (
        <>
          {dateFormatter(value)} :{timeFormatter(value)}
        </>
      )
    },
    {
      field: 'paymentDate',
      headerName: <>Payment Date</>,
      renderCell: ({ value }) => (
        <>
          {dateFormatter(value)} :{timeFormatter(value)}
        </>
      )
    },

    { field: 'paymentMethodName', headerName: <>Payment Mode</> },
    { field: 'paymentAmount', headerName: <>Payment Amount</> },
    { field: 'paymentReference', headerName: <>Payment Reference</> },
    { field: 'remarks', headerName: <>Remarks</> },
    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <button
            className="btn btn-primary shadow btn-xs sharp me-1"
            title="Email"
            disabled={row?.transactionNumber}
            onClick={() => emailHandler(row?.id)}>
            <i className="fa-solid fa-paper-plane"></i>
          </button>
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
  const emailHandler = (paymentReceivedId) => {
    if (paymentReceivedId) {
      emailConfirmation().then((result) => {
        if (result.isConfirmed) {
          //   paymentTransactionMutate({ paymentReceivedId });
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

export default PaymentReceivedAllTable;
