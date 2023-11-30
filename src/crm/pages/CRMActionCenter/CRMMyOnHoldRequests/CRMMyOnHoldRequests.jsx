import React from 'react';
import useUrlPagination from '../../../../flight/hooks/useUrlPagination';
import TableSearchBar from '../../../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import CRMMyOnHoldRequestsTable from '../../../components/CRMMyOnHoldRequests/CRMMyOnHoldRequestsTable';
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
const CRMMyOnHoldRequests = () => {
  const { page, size, setSize, setPage, searchParam } = useUrlPagination();

  return (
    <>
      <PageTitle activeMenu="My On-Hold Requests" motherMenu="Action Center" />
      <div className="card">
        <div className="card-header d-flex justify-content-between gap-2">
          <h4 className="card-title">My On-Hold Requests List</h4>
          <TableSearchBar placeholderText="Search" />
        </div>
        <div className="card-body table-container">
          <CRMMyOnHoldRequestsTable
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

export default CRMMyOnHoldRequests;
