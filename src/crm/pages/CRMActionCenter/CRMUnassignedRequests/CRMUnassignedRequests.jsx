import React, { useState } from 'react';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import TableSearchBar from '../../../../flight/components/Common/TableComponents/TableSearchBar';
import useUrlPagination from '../../../../flight/hooks/useUrlPagination';
import CRMAdvanceFilterIcon from '../../../components/CRMcommon/CRMAdvanceFilter/CRMAdvanceFilterIcon';
import CRMAdvanceFilter from '../../../components/CRMcommon/CRMAdvanceFilter/CRMAdvanceFilter';
import CRMUnassignedRequestsTable from '../../../components/CRMUnassignedRequests/CRMUnassignedRequestsTable';
import { useQuery } from '@tanstack/react-query';

const CRMUnassignedRequests = () => {
  // URL Pagination data
  const { page, size, setPage, setSize, searchParam, rollbackPageByRecords } =
    useUrlPagination();

  // advance filter helper state
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  const [advanceSearchQuery, setAdvanceSearchQuery] = useState({});

  // GET All UnAssigned Requests data
  const {
    data: { data: allUnAssignedRequestData = {} } = {},
    isLoading: allUnAssignedRequestIsLoading,
    refetch: refetchAllUnAssignedRequest
  } = useQuery(
    [
      `/api/Support/GetAllUnAssignedRequest?CustomerId=${searchParam}&PageNumber=${page}&PageSize=${size}&${advanceSearchQuery}`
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
            <TableSearchBar placeholderText={'Enter Customer Id'} />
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
