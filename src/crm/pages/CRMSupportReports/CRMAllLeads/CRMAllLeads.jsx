import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import TableSearchBar from '../../../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import CRMAllLeadsTable from '../../../components/CRMAllLeads/CRMAllLeadsTable';

const CRMAllLeads = () => {
  // URL Pagination data
  const { page, size, setPage, setSize, searchParam, rollbackPageByRecords } =
    useUrlPagination();

  const navigate = useNavigate();

  // GET All UnAssigned Requests data
  const {
    data: { data: allLeadsData = {} } = {},
    isLoading: allLeadsLoading,
    refetch: refetchallLeads
  } = useQuery(
    [
      `/api/Lead/GetAllLeads?Email=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ response = {} }) => {
        rollbackPageByRecords(response?.totalRecords);
      }
    }
  );

  return (
    <>
      <PageTitle activeMenu="All Leads" motherMenu="Support Reports" />
      <div className="card">
        <div className="card-header d-flex justify-content-between gap-2">
          <h4 className="card-title">All Leads List</h4>
          <div className="d-flex gap-2 align-items-center">
            <TableSearchBar placeholderText={'Enter Email'} />
            <button
              className="btn btn-info"
              onClick={() => navigate('/crm-all-leads/create')}>
              +Create
            </button>
            <button
              className="btn btn-warning"
              onClick={() => navigate('/crm-all-leads/upload')}>
              Upload
            </button>
          </div>
        </div>
        <div></div>
        <div className="card-body table-container">
          <CRMAllLeadsTable
            data={allLeadsData}
            dataLoading={allLeadsLoading}
            page={page}
            setPage={setPage}
            size={size}
            setSize={setSize}
            refetch={refetchallLeads}
          />
        </div>
      </div>
    </>
  );
};

export default CRMAllLeads;
