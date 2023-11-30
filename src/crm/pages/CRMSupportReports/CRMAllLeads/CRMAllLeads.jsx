import { useNavigate } from 'react-router-dom';
import React from 'react';
import useUrlPagination from '../../../../flight/hooks/useUrlPagination';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import TableSearchBar from '../../../../flight/components/Common/TableComponents/TableSearchBar';
import CRMAllTravelersTable from '../../../components/CRMAllTravelers/CRMAllTravelersTable';
import CRMAllLeadsTable from '../../../components/CRMAllLeads/CRMAllLeadsTable';
import CRMLeadsCreateForm from '../../../components/CRMAllLeads/CRMLeadsCreateForm';
const dummyData = [
  {
    id: 1,
    firstName: 'Tafsir',
    lastName: 'Ahmed',
    dateOfBirth: '01-01-1990',
    gender: 'Male',
    email: 'test@gmail.com',
    phone: '0170000000',
    interestedIn: 'Flight',
    otherDetails: 'Kashmir, India'
  },
  {
    id: 2,
    firstName: 'Tafsir',
    lastName: 'Ahmed',
    dateOfBirth: '01-01-1990',
    gender: 'Male',
    email: 'test@gmail.com',
    phone: '0170000000',
    interestedIn: 'Flight',
    otherDetails: 'Sikkim, India'
  }
];

const CRMAllLeads = () => {
  const { page, size, setSize, setPage, searchParam } = useUrlPagination();
  const navigate = useNavigate();
  return (
    <>
      <PageTitle activeMenu="All Leads" motherMenu="Support Reports" />
      <div className="card">
        <div className="card-header d-flex justify-content-between gap-2">
          <h4 className="card-title">All Leads List</h4>
          <div className="d-flex justify-content-between gap-2">
            <TableSearchBar placeholderText="Search" />
            <button
              className="btn btn-info"
              onClick={() => navigate('/crm-create-lead')}>
              + Create Leads
            </button>
          </div>
        </div>

        <div className="card-body table-container">
          <CRMAllLeadsTable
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

export default CRMAllLeads;
