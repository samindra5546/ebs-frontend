import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import TableSearchBar from '../../../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import CRMAllLeadsTable from '../../../components/CRMAllLeads/CRMAllLeadsTable';
import { crmDownloadExcelCsvFileGet } from '../../../utilities/helper/crmDownloadExelCsvFile';
import FilterFormBuilderWithExport from '../../../../common/components/FormComponents/FilterFormBuilderWithExport';

const CRMAllLeads = () => {
  const [show, setShow] = useState(false);
  const [queryFilters, setQueryFilters] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { page, size, setPage, setSize, searchParam, rollbackPageByRecords } =
    useUrlPagination();

  const navigate = useNavigate();

  const searchFields = [
    {
      name: 'firstName'
    },
    {
      name: 'lastName'
    },
    {
      name: 'phone',
      label: 'Phone Number'
    },
  ];
  
  const toggleFilterMenu = () => {
    setShow((prev) => {
      if (!prev) {
        return true;
      }

      setQueryFilters('');
      return false;
    });
  };

  // GET All UnAssigned Requests data
  const {
    data: { data: allLeadsData = {} } = {},
    isLoading: allLeadsLoading,
    refetch: refetchallLeads
  } = useQuery(
    [
      `/api/Lead/GetAllLeads?Email=${searchParam}&PageNumber=${page}&PageSize=${size}&${queryFilters}`
    ],
    {
      onSuccess: ({ response = {} }) => {
        rollbackPageByRecords(response?.totalRecords);
      }
    }
  );
  
  // download exel/CSV file handler
  const reportDonwloadhandler = (downloadType, searchQuery) => {
    const keyValuePairs = searchQuery.split('&');
    const resultObject = {};
    keyValuePairs.forEach((pair) => {
      const [key, value] = pair.split('=');
      resultObject[key] = isNaN(value) ? value : parseFloat(value) || value;
    });

    crmDownloadExcelCsvFileGet({
      payload: { ...resultObject, type: downloadType },
      apiEndoint: `/api/Report/GetAllTravelerExport?Type=${downloadType}&${searchQuery}`,
      fileName: 'Travelers Report',
      type: downloadType,
      setIsLoading
    });
  };

  return (
    <>
      <PageTitle activeMenu="All Leads" motherMenu="Support Reports" />
      
      <div className="card">
        <div className="card-header d-block">
          <div className="d-flex justify-content-between gap-2">
            <h4 className="card-title">All Leads List</h4>
            <div className="d-flex gap-2 align-items-center">
              <TableSearchBar placeholderText={'Enter Email'} />
              <button
                className={`action-btn-rounded ${show ? 'bg-danger' : 'bg-primary'
                  }`}
                onClick={toggleFilterMenu}>
                <i
                  className={`fa ${show ? 'fa-times' : 'fa-filter'
                    } text-white fs-5 d-block`}
                />
              </button>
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
          
          <FilterFormBuilderWithExport
            show={show}
            searchFields={searchFields}
            setQueryFilters={setQueryFilters}
            reportDonwloadhandler={reportDonwloadhandler}
            disableButtons={isLoading}
          />
        </div>
        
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
