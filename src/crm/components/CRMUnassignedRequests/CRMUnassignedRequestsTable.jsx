import React from 'react';
import CustomTable from '../../../flight/components/Common/TableComponents/CustomTable';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import { dateFormatter, timeFormatter } from '../../../utilities/dateFormatter';

const CRMUnassignedRequestsTable = ({ data, dataLoading }) => {
  console.log(data?.data);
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
      field: 'createdOn',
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
      field: 'serviceName',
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
      field: 'supportDescription',
      headerName: (
        <>
          Support <br /> Description
        </>
      )
    },
    {
      field: 'attachmentUrl',
      headerName: <>attachment URL</>,
      renderCell: ({ value }) => {
        return (
          <a
            href={value}
            target="_blank"
            className="d-flex gap-2 align-items-center">
            View attachment
            <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        );
      }
    },
    // {
    //   field: 'assignee',
    //   headerName: <>Assignee</>
    // },

    {
      field: 'status',
      headerName: <>status</>,
      renderCell: ({ row }) => {
        return (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-warning me-1"></i> {row?.status}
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
          {/* <button
            className="btn btn-info shadow btn-xs sharp me-1"
            title="Edit">
            <i className="fas fa-edit"></i>
          </button> */}
          <button
            className="btn btn-warning shadow btn-xs sharp me-1"
            title="Assigned">
            <i className="fa-solid fa-user-check"></i>
          </button>
          {/* <button
            className="btn btn-success shadow btn-xs sharp me-1"
            title="Assigned">
            <i className="fa-solid fa-thumbs-up"></i>
          </button> */}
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

export default CRMUnassignedRequestsTable;
