import React from 'react';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import TableSearchBar from '../../../../flight/components/Common/TableComponents/TableSearchBar';
import useUrlPagination from '../../../../flight/hooks/useUrlPagination';
import CRMCustomerTable from '../../../components/CRMAllCustomers/CRMCustomerTable/CRMCustomerTable';
import { useQuery } from '@tanstack/react-query';

const CRMAllCustomers = () => {
  const { page, size, setSize, setPage, searchParam, rollbackPageByRecords } =
    useUrlPagination();
  //GET All data
  const {
    data: { data: allCustomersData = {} } = {},
    isLoading: allCustomersLoading,
    refetch: refetchallCustomers
  } = useQuery(
    [
      `/api/Report/GetAllCustomer?Email=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ response = {} }) => {
        rollbackPageByRecords(response?.totalRecords);
      }
    }
  );
  return (
    <>
      <PageTitle activeMenu="All Customers" motherMenu="Support Reports" />
      <div className="card">
        <div className="card-header d-flex justify-content-between gap-2">
          <h4 className="card-title">All Customers List</h4>
          <TableSearchBar placeholderText="Enter Email" />
        </div>
        <div className="card-body table-container">
          <CRMCustomerTable
            data={allCustomersData}
            dataLoading={allCustomersLoading}
            page={page}
            setPage={setPage}
            size={size}
            setSize={setSize}
            refetch={refetchallCustomers}
          />
        </div>
      </div>
    </>
  );
};

export default CRMAllCustomers;
