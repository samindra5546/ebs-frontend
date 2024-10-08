import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { CrmComponentCode } from '../../../../constants/PermissionComponentCode';
import TableSearchBar from '../../../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import CRMAllSupportRequestsTable from '../../../components/CRMAllSupportRequests/CRMAllSupportRequestsTable';
import CRMAdvanceFilter from '../../../components/CRMcommon/CRMAdvanceFilter/CRMAdvanceFilter';
import CRMAdvanceFilterIcon from '../../../components/CRMcommon/CRMAdvanceFilter/CRMAdvanceFilterIcon';

const CRMAllSupportRequests = () => {
  const { page, size, setPage, setSize, searchParam, rollbackPageByRecords } =
    useUrlPagination();
  // advance filter helper state
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  const [advanceSearchQuery, setAdvanceSearchQuery] = useState('');

  const {
    data: { data: allSupportRequestData = {} } = {},
    isLoading: allSupportRequestLoading,
    refetch: refetchAllUnAssignedRequest
  } = useQuery(
    [
      `/api/Support/GetAllSupportRequest?SupportCode=${searchParam}&PageNumber=${page}&PageSize=${size}&${advanceSearchQuery}`
    ],
    {
      onSuccess: ({ response = {} }) => {
        rollbackPageByRecords(response?.totalRecords);
      }
    }
  );

  return (
    <>
      <PageTitle activeMenu="All Support Requests" motherMenu="All Support" />
      <PermissionWrapper componentCode={CrmComponentCode?.View}>
        <div className="card">
          <div className="card-header d-flex justify-content-between gap-2">
            <h4 className="card-title">All Support Requests List</h4>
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
            <CRMAllSupportRequestsTable
              data={allSupportRequestData}
              dataLoading={allSupportRequestLoading}
              page={page}
              setPage={setPage}
              size={size}
              setSize={setSize}
              refetch={refetchAllUnAssignedRequest}
            />
          </div>
        </div>
      </PermissionWrapper>
    </>
  );
};

export default CRMAllSupportRequests;
