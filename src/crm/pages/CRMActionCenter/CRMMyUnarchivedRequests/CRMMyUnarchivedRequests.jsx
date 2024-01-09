import React, { useState } from 'react';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import TableSearchBar from '../../../../flight/components/Common/TableComponents/TableSearchBar';
import CRMAdvanceFilterIcon from '../../../components/CRMcommon/CRMAdvanceFilter/CRMAdvanceFilterIcon';
import CRMAdvanceFilter from '../../../components/CRMcommon/CRMAdvanceFilter/CRMAdvanceFilter';
import { useQuery } from '@tanstack/react-query';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import CRMMyUnarchivedRequestsTable from '../../../components/CRMMyUnarchivedRequests/CRMMyUnarchivedRequestsTable';

const CRMMyUnarchivedRequests = () => {
  // URL Pagination data
  const { page, size, setPage, setSize, searchParam, rollbackPageByRecords } =
    useUrlPagination();

  // advance filter helper state
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  const [advanceSearchQuery, setAdvanceSearchQuery] = useState({});

  // GET All UnArchived Requests data
  const {
    data: { data: allUnArchivedRequestData = {} } = {},
    isLoading: allUnArchivedRequestIsLoading,
    refetch: refetchAllUnArchivedRequest
  } = useQuery(
    [
      `/api/Support/GetMyArchivedSupportTicket?CustomerId=${searchParam}&PageNumber=${page}&PageSize=${size}&${advanceSearchQuery}`
    ],
    {
      onSuccess: ({ response = {} }) => {
        rollbackPageByRecords(response?.totalRecords);
      }
    }
  );

  return (
    <>
      <PageTitle activeMenu="My Archived Requests" motherMenu="Action Center" />
      <div className="card">
        <div className="card-header d-flex justify-content-between gap-2">
          <h4 className="card-title">My Archived Requests List</h4>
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
          <CRMMyUnarchivedRequestsTable
            data={allUnArchivedRequestData}
            dataLoading={allUnArchivedRequestIsLoading}
            page={page}
            setPage={setPage}
            size={size}
            setSize={setSize}
            refetch={refetchAllUnArchivedRequest}
          />
        </div>
      </div>
    </>
  );
};

export default CRMMyUnarchivedRequests;
