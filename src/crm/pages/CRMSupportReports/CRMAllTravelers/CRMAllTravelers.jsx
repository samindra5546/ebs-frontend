import React from 'react';
import CRMAllTravelersTable from '../../../components/CRMAllTravelers/CRMAllTravelersTable';
import TableSearchBar from '../../../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import useUrlPagination from '../../../../flight/hooks/useUrlPagination';

const dummyData = [
  {
    id: 1,
    firstName: 'Tafsir',
    lastName: 'Ahmed',
    dateOfBirth: '01-01-1990',
    gender: 'Male',
    email: 'test@gmail.com',
    phone: '0170000000',
    nationality: 'Bangladesh',
    passportNumber: 'B000000',
    passportExpiry: '01-01-1990',
    passportImage: 'google.com',
    customer: 'No',
    associatedCustomers: 'FT1234'
  },
  {
    id: 2,
    firstName: 'Tafsir',
    lastName: 'Ahmed',
    dateOfBirth: '01-01-1990',
    gender: 'Male',
    email: 'test@gmail.com',
    phone: '0170000000',
    nationality: 'Bangladesh',
    passportNumber: 'B000000',
    passportExpiry: '01-01-1990',
    passportImage: 'google.com',
    customer: 'No',
    associatedCustomers: 'FT1234'
  }
];

const CRMAllTravelers = () => {
  const { page, size, setSize, setPage, searchParam } = useUrlPagination();

  return (
    <>
      <PageTitle activeMenu="All Travelers" motherMenu="Support Reports" />
      <div className="card">
        <div className="card-header d-flex justify-content-between gap-2">
          <h4 className="card-title">All Travelers List</h4>
          <TableSearchBar placeholderText="Search" />
        </div>
        <div className="card-body table-container">
          <CRMAllTravelersTable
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

export default CRMAllTravelers;
