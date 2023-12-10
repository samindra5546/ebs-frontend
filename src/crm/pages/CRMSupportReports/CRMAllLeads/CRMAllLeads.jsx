import { useNavigate } from 'react-router-dom';
import React, { useState } from 'react';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import TableSearchBar from '../../../../flight/components/Common/TableComponents/TableSearchBar';
import useUrlPagination from '../../../../flight/hooks/useUrlPagination';
import { useQuery } from '@tanstack/react-query';
import CRMAllLeadsTable from '../../../components/CRMAllLeads/CRMAllLeadsTable';

const CRMAllLeads = () => {
  // URL Pagination data
  const { page, size, setPage, setSize, searchParam, rollbackPageByRecords } =
    useUrlPagination();

  const navigate = useNavigate();

  // advance filter helper state
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  const [advanceSearchQuery, setAdvanceSearchQuery] = useState({});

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
              onClick={() => navigate('/crm-create-lead')}>
              +Create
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
