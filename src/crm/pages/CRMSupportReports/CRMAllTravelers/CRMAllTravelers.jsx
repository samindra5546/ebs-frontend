import React from 'react';
import CRMAllTravelersTable from '../../../components/CRMAllTravelers/CRMAllTravelersTable';
import TableSearchBar from '../../../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import useUrlPagination from '../../../../flight/hooks/useUrlPagination';
import { useQuery } from '@tanstack/react-query';

const CRMAllTravelers = () => {
  const { page, size, setSize, setPage, searchParam, rollbackPageByRecords } =
    useUrlPagination();
  //GET All data
  const {
    data: { data: allTravelersData = {} } = {},
    isLoading: allTravelersLoading,
    refetch: refetchallTravelers
  } = useQuery(
    [
      `/api/Report/GetAllTraveler?Email=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ response = {} }) => {
        rollbackPageByRecords(response?.totalRecords);
      }
    }
  );
  return (
    <>
      <PageTitle activeMenu="All Travelers" motherMenu="Support Reports" />
      <div className="card">
        <div className="card-header d-flex justify-content-between gap-2">
          <h4 className="card-title">All Travelers List</h4>
          <TableSearchBar placeholderText="Enter Email" />
        </div>
        <div className="card-body table-container">
          <CRMAllTravelersTable
            data={allTravelersData}
            dataLoading={allTravelersLoading}
            page={page}
            setPage={setPage}
            size={size}
            setSize={setSize}
            refetch={refetchallTravelers}
          />
        </div>
      </div>
    </>
  );
};

export default CRMAllTravelers;
