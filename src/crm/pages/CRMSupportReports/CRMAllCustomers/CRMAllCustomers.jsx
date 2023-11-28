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
import { useNavigate } from 'react-router-dom';

const dummyData = [
  {
    id: 1,
    signUpDate: '2023-11-01',
    lastActiveDate: '2023-11-01',
    name: 'John Doe',
    customerId: 'FT4321',
    email: 'test@gmail.com',
    phone: '0170000000',
    status: 'Active'
  },
  {
    id: 2,
    signUpDate: '2023-11-02',
    lastActiveDate: '2023-11-01',
    name: 'Jane Smith',
    customerId: 'FT1234',
    email: 'test@gmail.com',
    phone: '0170000000',
    status: 'inActive'
  }
];

const CRMAllCustomers = () => {
  const { page, size, searchParam } = useUrlPagination();
  const navigate = useNavigate();

  const columns = [
    {
      field: 'customerId',
      headerName: <>Customer ID</>
    },
    {
      field: 'signUpDate',
      headerClasses: 'w-10',
      headerName: <>Sign Up Date</>,
      renderCell: ({ value }) => (
        <>
          {dateFormatter(value)} <span>:</span>
          {timeFormatter(value)}
        </>
      )
    },
    {
      field: 'name',
      headerName: <>Name</>
    },
    ,
    {
      field: 'email',
      headerName: <>Email</>
    },
    {
      field: 'phone',
      headerName: <>Phone Number</>
    },
    {
      field: 'lastActiveDate',
      headerName: <>last Active Date</>
    },

    {
      field: 'status',
      headerName: <>status</>,
      headerClasses: 'text-center',
      bodyClasses: 'text-center',
      renderCell: ({ row }) => (
        <div className="d-flex justify-content-center ">
          {row?.status === 'Active' ? (
            <p className="m-0 bg-success text-white px-2 rounded-3 text-center ">
              Active
            </p>
          ) : (
            <p className="m-0 bg-danger text-white px-2 rounded-3 text-center ">
              Inactive
            </p>
          )}
        </div>
      )
    },

    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <button
            onClick={() => navigate(`/crm-customer-profile/${row.id}`)}
            className="btn btn-primary shadow btn-xs sharp me-1"
            title="View Profile">
            <i className="fas fa-eye"></i>
          </button>
        </div>
      )
    }
  ];

  return (
    <>
      <PageTitle activeMenu="All Customers" motherMenu="Action Center" />
      <div className="card">
        <div className="card-header d-flex justify-content-between gap-2">
          <h4 className="card-title">All Customers List</h4>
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

export default CRMAllCustomers;
