import React, { useState } from 'react';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import TableSearchBar from '../../../../flight/components/Common/TableComponents/TableSearchBar';
import CustomTable from '../../../../flight/components/Common/TableComponents/CustomTable';
import TablePagination from '../../../../flight/components/Common/TableComponents/TablePagination';
import useUrlPagination from '../../../../flight/hooks/useUrlPagination';
import {
  dateFormatter,
  timeFormatter
} from '../../../../utilities/dateFormatter';
import CRMAdvanceFilterIcon from '../../../components/CRMcommon/CRMAdvanceFilter/CRMAdvanceFilterIcon';
import CRMAdvanceFilter from '../../../components/CRMcommon/CRMAdvanceFilter/CRMAdvanceFilter';
import CRMUnassignedRequestsTable from '../../../components/CRMUnassignedRequests/CRMUnassignedRequestsTable';
import { useQuery } from '@tanstack/react-query';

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
  const { page, size, setPage, setSize, searchParam, rollbackPageByRecords } =
    useUrlPagination();
  // advance filter helper state
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  const [advanceSearchQuery, setAdvanceSearchQuery] = useState({});

  const {
    data: { data: allUnAssignedRequestData = {} } = {},
    isLoading: allUnAssignedRequestIsLoading,
    refetch: refetchAllUnAssignedRequest
  } = useQuery(
    [
      `/api/Support/GetAllUnAssignedRequest?PageNumber=${page}&PageSize=${size}&${advanceSearchQuery}`
    ],
    {
      onSuccess: ({ response = {} }) => {
        rollbackPageByRecords(response?.totalRecords);
      }
    }
  );

  return (
    <>
      <PageTitle activeMenu="Unassigned Requests" motherMenu="Action Center" />
      <div className="card">
        <div className="card-header d-flex justify-content-between gap-2">
          <h4 className="card-title">Unassigned Requests List</h4>
          <div className="d-flex gap-2 align-items-center">
            <TableSearchBar placeholderText={'Search'} />
            <CRMAdvanceFilterIcon
              show={show}
              handleShow={handleShow}
              handleClose={handleClose}
            />
          </div>
        </div>
        <div>
          <CRMAdvanceFilter
            show={show}
            setAdvanceSearchQuery={setAdvanceSearchQuery}
          />
        </div>
        <div className="card-body table-container">
          <CRMUnassignedRequestsTable
            data={allUnAssignedRequestData}
            dataLoading={allUnAssignedRequestIsLoading}
            page={page}
            setPage={setPage}
            size={size}
            setSize={setSize}
            refetch={refetchAllUnAssignedRequest}
          />
        </div>
      </div>
    </>
  );
};

export default CRMUnassignedRequests;
