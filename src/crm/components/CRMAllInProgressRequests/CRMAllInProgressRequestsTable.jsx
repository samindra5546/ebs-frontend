import React from 'react';
import CustomTable from '../../../flight/components/Common/TableComponents/CustomTable';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import { dateFormatter, timeFormatter } from '../../../utilities/dateFormatter';

const CRMAllInProgressRequestsTable = ({ data, dataLoading }) => {
  const columns = [
    {
      field: 'customerId',
      headerName: (
        <>
          Customer <br /> ID
        </>
      )
    },
    {
      field: 'generatedOn',
      headerClasses: 'w-10',
      headerName: (
        <>
          Generated <br /> on
        </>
      ),
      renderCell: ({ value }) => (
        <>
          {dateFormatter(value)} <br />
          {timeFormatter(value)}
        </>
      )
    },
    {
      field: 'supportId',
      headerName: (
        <>
          Support <br /> ID
        </>
      )
    },
    {
      field: 'service',
      headerName: <>service</>
    },
    {
      field: 'supportType',
      headerName: (
        <>
          Support <br /> Type
        </>
      )
    },
    {
      field: 'supportDetails',
      headerName: (
        <>
          Support <br /> Details
        </>
      )
    },
    {
      field: 'attachment',
      headerName: <>attachment​</>
    },
    {
      field: 'assignee',
      headerName: (
        <>
          Generated <br /> by
        </>
      )
    },

    {
      field: 'status',
      headerName: <>status</>
    },

    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <button
            className="btn btn-info shadow btn-xs sharp me-1"
            title="Edit">
            <i className="fas fa-edit"></i>
          </button>
          <button
            className="btn btn-warning shadow btn-xs sharp me-1"
            title="Assigned">
            <i className="fa-solid fa-user-check"></i>
          </button>
          <button
            className="btn btn-success shadow btn-xs sharp me-1"
            title="Assigned">
            <i className="fa-solid fa-thumbs-up"></i>
          </button>
        </div>
      )
    }
  ];
  return (
    <div className="table-container">
      <CustomTable columns={columns} data={data} tableLoading={dataLoading} />
      <TablePagination totalPages={1} totalRecords={10} />
    </div>
  );
};

export default CRMAllInProgressRequestsTable;
