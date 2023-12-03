import React from 'react';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import TableSearchBar from '../../../../flight/components/Common/TableComponents/TableSearchBar';
import CustomTable from '../../../../flight/components/Common/TableComponents/CustomTable';
import TablePagination from '../../../../flight/components/Common/TableComponents/TablePagination';
import useUrlPagination from '../../../../flight/hooks/useUrlPagination';
import {
  dateFormatter,
  timeFormatter
} from '../../../../utilities/dateFormatter';

const dummyData = [
  {
    id: 1,
    generatedOn: '2023-11-01',
    assignee: 'John Doe',
    customerId: 'FT4321',
    supportId: '123',
    supportDetails: 'Lorem ipsum dolor sit amet',
    service: 'Flight',
    supportType: 'Date Change​',
    status: 'Unassigned',
    attachment: 'https://tanstack.com/query/v5/docs/react'
  },
  {
    id: 2,
    generatedOn: '2023-11-02',
    assignee: 'Jane Smith',
    customerId: 'FT1234',
    supportId: '321',
    supportDetails: 'Consectetur adipiscing elit',
    service: 'Tour',
    supportType: 'Refund',
    status: 'In-Progress​',
    attachment: 'https://tanstack.com/query/v5/docs/react'
  }
];

const CRMUnassignedRequests = () => {
  const { page, size, searchParam } = useUrlPagination();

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
    <>
      <PageTitle activeMenu="Unassigned Requests" motherMenu="Action Center" />
      <div className="card">
        <div className="card-header d-flex justify-content-between gap-2">
          <h4 className="card-title">Unassigned Requests List</h4>
          <TableSearchBar placeholderText="Search" />
        </div>
        <div className="card-body table-container">
          <CustomTable
            columns={columns}
            data={dummyData}
            tableLoading={false}
          />

          <TablePagination totalPages={1} totalRecords={10} />
        </div>
      </div>
    </>
  );
};

export default CRMUnassignedRequests;
