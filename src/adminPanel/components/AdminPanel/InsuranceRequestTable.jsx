import React from 'react';
import CustomTable from '../../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import copyToClipboard from '../../../flight/helpers/copyToClipboard';
import { prettyDateTime } from '../../../utilities/dateFormatter';

const InsuranceRequestTable = ({ data, dataLoading, page, size }) => {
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
      field: 'bookingCode'
    },
    {
      field: 'serviceName'
    },

    {
      field: 'bookingDate',
      renderCell: ({ value }) => prettyDateTime(value)
    },
    {
      field: 'enrollemntId'
    },

    { field: 'uniqePassengerCode' },
    { field: 'uniqePassengerName' },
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
          'N/A'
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
          'N/A'
        );
      }
    },

    {
      field: 'status',
      headerName: 'Status',
      renderCell: ({ row }) => {
        return <div>{row?.status ? 'Success' : 'Failed'}</div>;
      }
    }
    // {
    //   field: 'actions',
    //   headerClasses: 'text-center sticky-col-right',
    //   bodyClasses: 'text-center sticky-col-right',
    //   renderCell: ({ row }) => (
    //     <div className="d-flex gap-1 justify-content-center">
    //       <button
    //         className="btn btn-primary shadow btn-xs sharp me-1"
    //         title="Retry transaction"
    //         disabled={row?.transactionNumber}
    //         onClick={() =>
    //           paymentTransactionHandler(row?.transactionRequestId)
    //         }>
    //         <i className="fa-solid fa-rotate-right"></i>
    //       </button>
    //     </div>
    //   )
    // }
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

export default InsuranceRequestTable;
