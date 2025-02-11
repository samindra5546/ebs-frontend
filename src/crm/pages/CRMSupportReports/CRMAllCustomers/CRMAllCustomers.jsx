import { useQuery } from '@tanstack/react-query';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import FilterFormBuilderWithExport from '../../../../common/components/FormComponents/FilterFormBuilderWithExport';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { CrmComponentCode } from '../../../../constants/PermissionComponentCode';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import CRMCustomerTable from '../../../components/CRMAllCustomers/CRMCustomerTable/CRMCustomerTable';
import { crmDownloadExcelCsvFileGet } from './../../../utilities/helper/crmDownloadExelCsvFile';

const CRMAllCustomers = () => {
  const [queryFilters, setQueryFilters] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { page, size, setSize, setPage, rollbackPageByRecords } =
    useUrlPagination();

  const defaultValues = {
    from: moment.utc().startOf('month').format('YYYY-MM-DDT00:00:00'),
    to: moment().format('YYYY-MM-DDT23:59:59')
  };

  useEffect(() => {
    const defaultParams = new URLSearchParams(defaultValues).toString();
    setQueryFilters(defaultParams);
  }, []);

  const searchFields = [
    {
      name: 'createDateFrom',
      controller: DatePickerController,
      inputProps: {
        defaultValue: defaultValues?.from
      }
    },
    {
      name: 'createDateTo',
      controller: DatePickerController,
      inputProps: {
        defaultValue: defaultValues?.to
      }
    },
    {
      name: 'lastActiveDateFrom',
      controller: DatePickerController,
      inputProps: {
        defaultValue: defaultValues?.from
      }
    },
    {
      name: 'lastActiveDateTo',
      controller: DatePickerController,
      inputProps: {
        defaultValue: defaultValues?.to
      }
    },
    {
      name: 'customerId'
    },
    {
      name: 'customerName'
    },
    {
      name: 'email'
    },
    {
      name: 'phone',
      label: 'Phone Number'
    }
  ];

  //GET All data
  const {
    data: { data: allCustomersData = {} } = {},
    isLoading: allCustomersLoading,
    refetch: refetchAllCustomers
  } = useQuery(
    [
      `/api/Report/GetAllCustomer?PageNumber=${page}&PageSize=${size}&${queryFilters}`
    ],
    {
      enabled: !!queryFilters,
      onSuccess: ({ response = {} }) => {
        rollbackPageByRecords(response?.totalRecords);
      }
    }
  );

  // download excel/CSV file handler
  const reportDownloadHandler = (downloadType, searchQuery) => {
    const keyValuePairs = searchQuery.split('&');
    const resultObject = {};
    keyValuePairs.forEach((pair) => {
      const [key, value] = pair.split('=');
      resultObject[key] = isNaN(value) ? value : parseFloat(value) || value;
    });

    crmDownloadExcelCsvFileGet({
      payload: { ...resultObject, type: downloadType },
      apiEndoint: `/api/Report/GetAllCustomerExport?Type=${downloadType}&${searchQuery}`,
      fileName: 'Customer Report',
      type: downloadType,
      setIsLoading
    });
  };

  return (
    <>
      <PageTitle activeMenu="All Customers" motherMenu="Support Reports" />

      <PermissionWrapper componentCode={CrmComponentCode?.View}>
        <div className="card">
          <div className="card-header d-block">
            <div className="d-flex justify-content-between gap-2">
              <h4 className="card-title">All Customers List</h4>
            </div>

            <FilterFormBuilderWithExport
              show
              searchFields={searchFields}
              setQueryFilters={setQueryFilters}
              reportDonwloadhandler={reportDownloadHandler}
              disableButtons={isLoading}
            />
          </div>

          <div className="card-body">
            <CRMCustomerTable
              data={allCustomersData}
              dataLoading={allCustomersLoading}
              page={page}
              setPage={setPage}
              size={size}
              setSize={setSize}
              refetch={refetchAllCustomers}
            />
          </div>
        </div>
      </PermissionWrapper>
    </>
  );
};

export default CRMAllCustomers;
