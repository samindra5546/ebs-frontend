import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { CrmComponentCode } from '../../../../constants/PermissionComponentCode';
import TableSearchBar from '../../../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import CRMMyOnHoldRequestsTable from '../../../components/CRMMyOnHoldRequests/CRMMyOnHoldRequestsTable';
import CRMAdvanceFilter from '../../../components/CRMcommon/CRMAdvanceFilter/CRMAdvanceFilter';
import CRMAdvanceFilterIcon from '../../../components/CRMcommon/CRMAdvanceFilter/CRMAdvanceFilterIcon';

const CRMMyOnHoldRequests = () => {
  // URL Pagination data
  const { page, size, setPage, setSize, searchParam, rollbackPageByRecords } =
    useUrlPagination();

  // advance filter helper state
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  const [advanceSearchQuery, setAdvanceSearchQuery] = useState('');

  // GET All UnAssigned Requests data
  const {
    data: { data: allAssignedRequestData = {} } = {},
    isLoading: allAssignedRequestIsLoading,
    refetch: refetchAllAssignedRequest
  } = useQuery(
    [
      `/api/Support/GetOnHoldMySupportTicket?SupportCode=${searchParam}&PageNumber=${page}&PageSize=${size}&${advanceSearchQuery}`
    ],
    {
      onSuccess: ({ response = {} }) => {
        rollbackPageByRecords(response?.totalRecords);
      }
    }
  );

  return (
    <>
      <PageTitle activeMenu="My On-Hold Requests" motherMenu="Action Center" />

      <PermissionWrapper componentCode={CrmComponentCode?.View}>
        <div className="card">
          <div className="card-header d-flex justify-content-between gap-2">
            <h4 className="card-title">My On-Hold Requests List</h4>
            <div className="d-flex gap-2 align-items-center">
              <TableSearchBar placeholderText={'Enter Support Id'} />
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
            <CRMMyOnHoldRequestsTable
              data={allAssignedRequestData}
              dataLoading={allAssignedRequestIsLoading}
              page={page}
              setPage={setPage}
              size={size}
              setSize={setSize}
              refetch={refetchAllAssignedRequest}
            />
          </div>
        </div>
      </PermissionWrapper>
    </>
  );
};

export default CRMMyOnHoldRequests;
