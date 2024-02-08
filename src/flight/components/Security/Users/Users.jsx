import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import PasswordInputController from '../../../../common/components/FormComponents/PasswordInputController';
import SelectInputController from '../../../../common/components/FormComponents/SelectInputController';
import SimpleFormActions from '../../../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../../../common/components/FormComponents/SwitchInputController';
import ActiveStatusTableCell from '../../../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { scrollToForm } from '../../../../utilities/helperUtils';
import { validateEmail } from '../../../../utilities/validationUtils';
import { deleteConfirmation } from '../../../helpers/swalConfirmations';
import useFlightCreate from '../../../hooks/useFlightCreate';
import useFlightDelete from '../../../hooks/useFlightDelete';
import useFlightUpdate from '../../../hooks/useFlightUpdate';
import CustomTable from '../../Common/TableComponents/CustomTable';
import TablePagination from '../../Common/TableComponents/TablePagination';
import TableSearchBar from '../../Common/TableComponents/TableSearchBar';
import PageTitle from '../../SharedLayouts/PageTitle';
import { notifyError } from '../../SharedLayouts/Toaster';

const Users = () => {
  const [userId, setUserId] = useState('');

  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  //getting all users data
  const {
    isLoading: allUserLoading,
    refetch,
    data: { data: allUsers = {} } = {}
  } = useQuery(
    [
      `/api/User/GetAll?UserName=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  //getting roles
  const { data: { data: roles = [] } = {} } = useQuery(
    [`/api/Role/DropdownForRoles`],
    {
      cacheTime: 0,
      onError: ({ response }) => {
        notifyError(response?.data?.message);
      }
    }
  );

  //user create validation schema
  let rolesData = roles?.map((item = {}) => `${item?.id}`);

  const user_create_schema = yup
    .object({
      userName: yup
        .string()
        .trim()
        .required('Name is required')
        .max(200, 'Name should be less than 200 characters'),
      password: yup
        .string()
        .trim()
        .required('Password is required')
        .max(200, 'Password should be less than 200 characters'),
      email: validateEmail()
        .required('Email is required')
        .max(200, 'Email should be less than 200 characters'),
      roleId: yup
        .mixed()
        .oneOf(rolesData ?? [], 'Choose a Role')
        .required()
    })
    .required();

  //user update validation schema
  const user_update_schema = yup
    .object({
      userName: yup
        .string()
        .trim()
        .required('Name is required')
        .max(200, 'Name should be less than 200 characters'),
      email: validateEmail()
        .required('Email is required')
        .max(200, 'Email should be less than 200 characters'),
      roleId: yup
        .mixed()
        .oneOf(rolesData ?? [], 'Choose a Role')
        .required()
    })
    .required();

  // user create mutation
  const { mutate: userAddMutate, isLoading: userLoading } = useFlightCreate({
    endpoint: '/api/User/Add',
    onSuccess: () => {
      refetch();
      reset();
    }
  });
  // user update mutation
  const { mutate: userUpdateMutate, isLoading: userUpdateLoading } =
    useFlightUpdate({
      endpoint: '/api/User/Update',
      onSuccess: () => {
        setUserId('');
        refetch();
        reset();
      }
    });

  const { data: { data: singleUsers = {} } = {} } = useQuery(
    [`/api/User/Get/${userId}`],
    {
      enabled: !!userId,
      onSuccess: ({ data }) => {
        setFormValues(data);
      }
    }
  );

  // user submit form
  const { handleSubmit, setFocus, setValue, reset, control } = useForm({
    mode: 'all',
    resolver: yupResolver(userId ? user_update_schema : user_create_schema)
  });

  const onSubmit = (data) => {
    if (userId) {
      userUpdateMutate({ ...data, id: userId });
    } else {
      userAddMutate(data);
    }
  };

  const formInputs = [
    {
      name: 'email',
      required: true,
      inputProps: {
        type: 'email'
      }
    },
    {
      name: 'password',
      required: true,
      hideField: !!userId,
      controller: PasswordInputController
    },
    {
      label: 'Name',
      name: 'userName',
      required: true
    },
    {
      label: 'Role',
      name: 'roleId',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: roles
      }
    },
    {
      label: 'Status',
      name: 'isActive',
      controller: SwitchInputController
    }
  ];

  const filteredFormInputs = formInputs?.filter((item) => !item?.hideField);

  const setFormValues = (data) => {
    reset();

    filteredFormInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    setFocus(filteredFormInputs[0].name);
    scrollToForm();
  };

  // user Delete mutation
  const { mutate: userDeleteMutate } = useFlightDelete({
    endpoint: '/api/User/Delete',
    onSuccess: () => {
      Swal.fire('Deleted!', 'Entry has been deleted.', 'success');
      refetch();
      reset();
    }
  });

  // password reset mutation
  const { mutate: passwordResetMutate } = useFlightCreate({
    endpoint: '/api/User/ResetUserPasswordByAdmin',
    onSuccess: () => {
      Swal.fire('Reset Password!', 'Password has been reset.', 'success');
      refetch();
    }
  });

  const userDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setUserId(id);
          userDeleteMutate(id);
        }
      });
    }
  };

  const passwordResetHandler = async (id, userName = '') => {
    if (id) {
      const { isConfirmed } = await Swal.fire({
        title: `Reset Password ${!!userName && 'for ' + userName}?`,
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#9568FF',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, reset it!'
      });

      if (isConfirmed) {
        passwordResetMutate({ id });
      }
    }
  };

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => index + 1
    },
    {
      field: 'userName'
    },
    {
      field: 'email'
    },
    {
      field: 'roleName',
      headerName: 'User Role'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'action',
      headerClasses: 'w-10 text-center',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <button
            onClick={() => setUserId(row?.id)}
            title="User Update"
            className="btn btn-primary shadow btn-xs sharp me-1"
            disabled={row?.id === userId}>
            <i className="fas fa-edit"></i>
          </button>
          <button
            onClick={() => passwordResetHandler(row?.id, row?.userName)}
            className="btn btn-warning shadow btn-xs sharp me-1"
            title="Password Reset">
            <i className="fas fa-key"></i>
          </button>
          <button
            className="btn btn-danger shadow btn-xs sharp"
            title="User Delete"
            onClick={() => {
              userDeleteHandler(row?.id);
            }}>
            <i className="fa fa-trash"></i>
          </button>
        </div>
      )
    }
  ];

  const handleFormReset = () => {
    reset();
    setUserId(null);
  };

  return (
    <Fragment>
      <PageTitle activeMenu="User" motherMenu="User Management" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {userId ? 'Update' : 'Create'} User
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <SimpleFormBuilder
                    control={control}
                    formInputs={filteredFormInputs}
                  />
                  <SimpleFormActions
                    onFormReset={handleFormReset}
                    onUpdateReset={() => setFormValues(singleUsers)}
                    isUpdating={!!userId}
                    isLoading={userLoading || userUpdateLoading}
                  />
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">Users List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <CustomTable
                columns={tableColumns}
                data={allUsers?.data}
                tableLoading={allUserLoading}
              />

              <TablePagination
                totalPages={allUsers?.totalPages}
                totalRecords={allUsers?.totalRecords}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Users;
