import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import FormPermissionWrapper from '../../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import SimpleFormActions from '../../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../../constants/PermissionComponentCode';
import CustomTable from '../../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../../flight/components/Common/TableComponents/TableSearchBar';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../../flight/helpers/validationMessageHandler';
import useSecurityCreate from '../../hooks/useSecurityCreate';
import useSecurityDelete from '../../hooks/useSecurityDelete';
import useSecurityUpdate from '../../hooks/useSecurityUpdate';

const Modules = () => {
  const [moduleId, setModuleId] = useState('');
  const inputFormRef = useRef(null);

  //getting modules data
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const {
    data: { data: allModules } = {},
    isLoading: allModulesLoading,
    refetch
  } = useQuery(
    [
      `/api/Module/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  //Module create schema
  const module_schema = yup
    .object()
    .shape({
      name: yup
        .string()
        .trim()
        .required('Module name is required')
        .max(200, 'Module name should be less than 200 characters')
    })
    .required();

  // Module create mutation
  const { mutate: moduleAddMutate, isLoading: moduleLoading } =
    useSecurityCreate({
      endpoint: '/api/Module/Add',
      onSuccess: () => {
        reset();
        refetch();
      }
    });

  // Module update mutation
  const { mutate: moduleUpdateMutate, isLoading: moduleUpdateLoading } =
    useSecurityUpdate({
      endpoint: '/api/Module/Update',
      onSuccess: () => {
        refetch();
        reset();
        setModuleId('');
      }
    });

  // Module submit form
  const { control, handleSubmit, setValue, setFocus, reset, clearErrors } =
    useForm({
      mode: 'all',
      resolver: yupResolver(module_schema)
    });

  const onSubmit = (data) => {
    if (moduleId) {
      moduleUpdateMutate({
        ...singleModule,
        ...data
      });
    } else {
      moduleAddMutate(data);
    }
  };
  //get by id Data
  const { data: { data: singleModule } = {} } = useQuery(
    [`/api/Module/Get/${moduleId}`],

    {
      enabled: !!moduleId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setModuleId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const setFormValues = (data) => {
    clearErrors();
    setValue('name', data?.name);
    setFocus('name');
  };

  const { mutate: moduleDeleteMutate, isLoading: moduleDeleteLoading } =
    useSecurityDelete({
      endpoint: '/api/Module/Delete',
      onSuccess: (response) => {
        Swal.fire('Deleted!', `${response.data.message}`, 'success');
        refetch();
        reset();
      }
    });

  const moduleDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          moduleDeleteMutate(id);
        }
      });
    }
  };

  const handleFormReset = () => {
    reset();
    setModuleId('');
  };

  const formInputs = [
    {
      name: 'name',
      label: 'Module Name'
    }
  ];

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'name',
      headerName: 'Module Name'
    },
    {
      field: 'actions',
      headerClasses: 'w-5 text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center h4">
            <PermissionWrapper componentCode={AdminComponentCode.Update}>
              <button
                onClick={() => setModuleId(row?.id)}
                disabled={row?.id === moduleId}
                className="btn btn-primary shadow btn-xs sharp me-1">
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
            <PermissionWrapper componentCode={AdminComponentCode.Delete}>
              {moduleDeleteLoading && moduleId === row?.id ? (
                <Loader moduleDeleteLoading />
              ) : (
                <button
                  className="btn btn-danger shadow btn-xs sharp"
                  onClick={() => {
                    moduleDeleteHandler(row?.id);
                  }}>
                  <i className="fa fa-trash"></i>
                </button>
              )}
            </PermissionWrapper>
          </div>
        );
      }
    }
  ];

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Module"
        motherMenu="Configuration"
        pageContent="Module"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}
          isUpdating={!!moduleId}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {moduleId ? 'Update' : 'Create'} Module
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    action="#"
                    method="post"
                    onSubmit={handleSubmit(onSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={formInputs}
                    />
                    <SimpleFormActions
                      onFormReset={handleFormReset}
                      onUpdateReset={() => setFormValues(singleModule)}
                      isUpdating={!!moduleId}
                      isLoading={moduleLoading || moduleUpdateLoading}
                    />
                  </form>
                </div>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>
        <PermissionWrapper componentCode={AdminComponentCode.View}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">Modules List</h4>
                <TableSearchBar />
              </div>
              <div className="card-body">
                <CustomTable
                  columns={tableColumns}
                  data={allModules?.data}
                  tableLoading={allModulesLoading}
                />

                <TablePagination
                  totalPages={allModules?.totalPages}
                  totalRecords={allModules?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default Modules;
