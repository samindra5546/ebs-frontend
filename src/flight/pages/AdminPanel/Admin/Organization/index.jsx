import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useState } from 'react';
import { scrollToForm } from '../../../../../utilities/helperUtils';
import OrganizationForm from '../../../../components/AdminPanel/Admin/Organization/OrganizationForm';
import OrganizationTable from '../../../../components/AdminPanel/Admin/Organization/OrganizationTable';
import TableSearchBar from '../../../../components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../../../components/SharedLayouts/PageTitle';
import useFlightCreate from '../../../../hooks/useFlightCreate';
import useFlightUpdate from '../../../../hooks/useFlightUpdate';
import useUrlPagination from '../../../../hooks/useUrlPagination';
import useValidatedForm from '../../../../hooks/useValidatedForm';
import { organizationSchema } from './validation';

const Organization = () => {
  const [organizationId, setOrganizationId] = useState('');
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  //#region Network-Operations
  // getting organization data
  const {
    data: allOrganizations,
    isLoading: allOrganizationsLoading,
    refetch: refetchAllOrganizations
  } = useQuery(
    [
      `/api/Organization/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  const { data: { data: organizationForUpdate = {} } = {} } = useQuery(
    [`/api/Organization/Get/${organizationId}`],
    {
      enabled: !!organizationId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormData(data);
      }
    }
  );

  // organization create mutation
  const { mutate: orgAddMutate, isLoading: orgAddLoading } = useFlightCreate({
    endpoint: '/api/Organization/Add',
    onSuccess: () => {
      refetchAllOrganizations();
      clearFormData();
    }
  });

  // organization update mutation
  const { mutate: orgUpdateMutate, isLoading: orgUpdateLoading } =
    useFlightUpdate({
      endpoint: '/api/Organization/Update',
      onSuccess: () => {
        refetchAllOrganizations();
        clearFormData();
      }
    });
  //#endregion

  //#region Form-Control
  // organization submit form
  const { control, setValue, setFocus, reset } =
    useValidatedForm(organizationSchema);

  const handleFormSubmit = (data) => {
    if (organizationId) {
      data['id'] = organizationForUpdate?.id;
      orgUpdateMutate(data);
    } else {
      orgAddMutate(data);
    }
  };

  const clearFormData = (clearForm = true) => {
    reset();
    if (clearForm) {
      setOrganizationId('');
    } else {
      setFormData(organizationForUpdate);
    }
  };

  // organization update handler
  const setFormData = (data) => {
    clearFormData();
    setValue('name', data?.name);
    setFocus('name');
    scrollToForm();
  };

  //#endregion

  return (
    <Fragment>
      <PageTitle activeMenu="Organization" motherMenu="Configuration" />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {organizationId ? 'Update' : 'Add'} Organization
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <OrganizationForm
                  control={control}
                  isLoading={orgAddLoading || orgUpdateLoading}
                  isUpdating={!!organizationId}
                  handleFormSubmit={handleFormSubmit}
                  formReset={clearFormData}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">Organizations List</h4>
              <TableSearchBar />
            </div>

            <div className="card-body">
              <OrganizationTable
                allOrganizations={allOrganizations}
                allOrganizationsLoading={allOrganizationsLoading}
                refetch={refetchAllOrganizations}
                reset={reset}
                setOrganizationId={setOrganizationId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Organization;

