import React from 'react';
import {
  dateFormatter,
  timeFormatter
} from '../../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../../utilities/helperUtils';
import CustomTable from '../../Common/TableComponents/CustomTable';
import TablePagination from '../../Common/TableComponents/TablePagination';

const PaymentReceivedAllTable = ({
  data,
  dataLoading,
  page,
  size,
  modalShowHandler,
  setId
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
      headerName: 'Request Id'
    },
    {
      field: 'requestDate',
      headerName: 'Request Date',
      renderCell: ({ value }) => (
        <>
          {dateFormatter(value)} :{timeFormatter(value)}
        </>
      )
    },

    {
      field: 'serviceName',
      headerName: 'Service Name',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'customerName'
    },
    {
      field: 'phone',
      headerName: 'Booking Contact No '
    },
    {
      field: 'bookingDate',
      headerName: 'Booking Date',
      renderCell: ({ value }) => (
        <>
          {dateFormatter(value)} :{timeFormatter(value)}
        </>
      )
    },
    {
      field: 'paymentDate',
      headerName: 'Payment Date',
      renderCell: ({ value }) => (
        <>
          {dateFormatter(value)} :{timeFormatter(value)}
        </>
      )
    },
    { field: 'paymentMethodName', headerName: 'Payment Mode' },
    { field: 'paymentAmount', headerName: 'Payment Amount' },
    { field: 'paymentReference', headerName: 'Payment Reference' },
    { field: 'remarks', headerName: 'Remarks' },
    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <button
            className="btn btn-warning shadow btn-xs sharp me-1"
            title="Email"
            disabled={row?.transactionNumber}
            onClick={() => {
              setId(row?.id);
              modalShowHandler(true);
            }}>
            <i className="fa-solid fa-envelope"></i>
          </button>
        </div>
      )
    }
  ];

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
