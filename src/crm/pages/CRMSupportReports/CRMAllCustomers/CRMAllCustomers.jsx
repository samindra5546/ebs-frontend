import React from 'react';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import TableSearchBar from '../../../../flight/components/Common/TableComponents/TableSearchBar';
import useUrlPagination from '../../../../flight/hooks/useUrlPagination';
import CRMCustomerTable from '../../../components/CRMAllCustomers/CRMCustomerTable/CRMCustomerTable';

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
  const { page, size, setSize, setPage, searchParam } = useUrlPagination();

  return (
    <>
      <PageTitle activeMenu="All Customers" motherMenu="Support Reports" />
      <div className="card">
        <div className="card-header d-flex justify-content-between gap-2">
          <h4 className="card-title">All Customers List</h4>
          <TableSearchBar placeholderText="Search" />
        </div>
        <div className="card-body table-container">
          <CRMCustomerTable
            data={dummyData}
            dataLoading={false}
            page={page}
            setPage={setPage}
            size={size}
            setSize={setSize}
          />
        </div>
      </div>
    </>
  );
};

export default CRMAllCustomers;
