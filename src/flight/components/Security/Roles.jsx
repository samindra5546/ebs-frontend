import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import SimpleFormActions from '../../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import { deleteConfirmation } from '../../helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../helpers/validationMessageHandler';
import useFlightCreate from '../../hooks/useFlightCreate';
import useFlightDelete from '../../hooks/useFlightDelete';
import useFlightUpdate from '../../hooks/useFlightUpdate';
import CustomTable from '../Common/TableComponents/CustomTable';
import TablePagination from '../Common/TableComponents/TablePagination';
import TableSearchBar from '../Common/TableComponents/TableSearchBar';
import PageTitle from '../SharedLayouts/PageTitle';

const Roles = () => {
  const [roleId, setRoleId] = useState('');
  const inputFormRef = useRef(null);

  //getting roles data
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const {
    isLoading: allRolesLoading,
    refetch,
    data: { data: allRoles = {} } = {}
  } = useQuery(
    [
      `/api/Role/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],

    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  const formInputs = [
    {
      name: 'name',
      label: 'Role Name',
      required: true
    }
  ];

  const tableColumns = [
    {
      field: 'id',
      headeName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => index + 1
    },
    {
      field: 'name',
      headerName: 'Role Name'
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <button
              className="btn btn-primary shadow btn-xs sharp me-1"
              title="Edit"
              onClick={() => setRoleId(row?.id)}
              disabled={roleId === row?.id}>
              <i className="fas fa-edit"></i>
            </button>
            <button
              onClick={() => deleteHandler(row?.id)}
              className="btn btn-danger shadow btn-xs sharp"
              title="Delete"
              disabled={roleDeleteLoading}>
              <i className="fas fa-trash"></i>
            </button>
          </div>
        );
      }
    }
  ];

  //role create schema
  const role_schema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required('Role is required')
        .max(200, 'Role should be less than 200 characters')
    })
    .required();

  // role create mutation
  const { mutate: roleAddMutate, isLoading: roleLoading } = useFlightCreate({
    endpoint: '/api/Role/Add',
    onSuccess: () => {
      reset();
      refetch();
    }
  });
  // role update mutation
  const { mutate: roleUpdateMutate, isLoading: roleUpdateLoading } =
    useFlightUpdate({
      endpoint: '/api/Role/Update',
      onSuccess: () => {
        refetch();
        reset();
        setRoleId('');
      }
    });

  const { data: { data: singleRoleData } = {} } = useQuery(
    [`/api/Role/Get/${roleId}`],
    {
      enabled: !!roleId,
      cacheTime: 0,
      onSuccess: ({ data: response }) => {
        roleUpdateHandler(response);
      }
    }
  );

  // role submit form
  const { handleSubmit, setValue, setFocus, control, clearErrors, reset } =
    useForm({
      mode: 'all',
      resolver: yupResolver(role_schema)
    });

  const onSubmit = (data) => {
    if (roleId) {
      roleUpdateMutate({
        id: roleId,
        name: data.name
      });
    } else {
      roleAddMutate(data);
    }
  };

  const { mutate: roleDeleteMutate, isLoading: roleDeleteLoading } =
    useFlightDelete({
      endpoint: '/api/Role/Delete',
      enabled: !!roleId,
      onSuccess: () => {
        Swal.fire('Deleted!', 'Entry has been deleted.', 'success');
        refetch();
        reset();
        setRoleId('');
      },
      onError: handleOnErrorValidationMessage
    });

  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setRoleId(id);
          roleDeleteMutate(id);
        }
      });
    }
  };

  // role update handler
  const roleUpdateHandler = (data) => {
    setRoleId(data?.id);
    clearErrors();
    setValue('name', data.name);
    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  const handleFormReset = () => {
    setRoleId(null);
    reset();
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle activeMenu="Roles" motherMenu="User Management" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">{roleId ? `Update` : `Add`} Role</h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <SimpleFormBuilder
                    control={control}
                    formInputs={formInputs}
                  />
                  <SimpleFormActions
                    onFormReset={handleFormReset}
                    onUpdateReset={() => roleUpdateHandler(singleRoleData)}
                    isUpdating={!!roleId}
                    isLoading={roleLoading || roleUpdateLoading}
                  />
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title ">Roles List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <CustomTable
                columns={tableColumns}
                data={allRoles?.data}
                tableLoading={allRolesLoading}
              />

              <TablePagination
                totalPages={allRoles?.totalPages}
                totalRecords={allRoles?.totalRecords}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Roles;
