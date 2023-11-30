import React from 'react';
import useUrlPagination from '../../../../flight/hooks/useUrlPagination';
import TableSearchBar from '../../../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import CRMAllInProgressRequestsTable from '../../../components/CRMAllInProgressRequests/CRMAllInProgressRequestsTable';
const dummyData = [
  {
    id: 1,
    generatedOn: '2023-11-01',
    assignee: 'John Doe',
    customerId: 'FT4321',
    supportId: '123',
    supportDetails: 'Lorem ipsum dolor sit amet',
    service: 'Flight',
    supportType: 'Date Change',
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
    status: 'In-Progress',
    attachment: 'https://tanstack.com/query/v5/docs/react'
  }
];
const CRMAllInProgressRequests = () => {
  const { page, size, setSize, setPage, searchParam } = useUrlPagination();

  return (
    <>
      <PageTitle
        activeMenu="All In-Progress Requests"
        motherMenu="All Support"
      />
      <div className="card">
        <div className="card-header d-flex justify-content-between gap-2">
          <h4 className="card-title">All In-Progress Requests List</h4>
          <TableSearchBar placeholderText="Search" />
        </div>
        <div className="card-body table-container">
          <CRMAllInProgressRequestsTable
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

export default CRMAllInProgressRequests;
