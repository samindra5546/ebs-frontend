import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation, useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import SimpleFormActions from '../../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import flightAPI from '../../helpers/flightAPI';
import mutationToaster from '../../helpers/mutationToaster';
import { deleteConfirmation } from '../../helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../helpers/validationMessageHandler';
import useFlightDelete from '../../hooks/useFlightDelete';
import CustomTable from '../Common/TableComponents/CustomTable';
import TablePagination from '../Common/TableComponents/TablePagination';
import TableSearchBar from '../Common/TableComponents/TableSearchBar';
import PageTitle from '../SharedLayouts/PageTitle';
import Loader from '../SharedLayouts/Loader';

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
    .object({
      name: yup
        .string()
        .trim()
        .required('Module name is required')
        .max(200, 'Module name should be less than 200 characters')
    })
    .required();

  // Module create mutation
  const { mutate: moduleAddMutate, isLoading: moduleLoading } = useMutation(
    (payload) => mutationToaster(flightAPI.post('/api/Module/Add', payload)),
    {
      onSuccess: () => {
        reset();
        refetch();
      }
    }
  );

  // Module update mutation
  const { mutate: moduleUpdateMutate, isLoading: moduleUpdateLoading } =
    useMutation(
      (payload) =>
        mutationToaster(flightAPI.put('/api/Module/Update', payload)),
      {
        onSuccess: () => {
          refetch();
          reset();
          setModuleId('');
        }
      }
    );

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
      }
    }
  );

  const setFormValues = (data) => {
    clearErrors();
    setValue('name', data?.name);
    setFocus('name');
  };

  const { mutate: moduleDeleteMutate, isLoading: moduleDeleteLoading } =
    useFlightDelete({
      endpoint: '/api/Module/Delete',
      onSuccess: (response) => {
        Swal.fire('Deleted!', `${response.data.message}`, 'success');
        refetch();
        reset();
      },
      onError: handleOnErrorValidationMessage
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
      field: 'Action',
      headerClasses: 'w-5 text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center h4">
            <button
              onClick={() => setModuleId(row?.id)}
              disabled={row?.id === moduleId}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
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
      </div>
    </Fragment>
  );
};

export default Modules;
