// --- third-party packages ---
import { Fragment, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import * as yup from 'yup';

// --- other modules ---
import FormPermissionWrapper from '@/common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '@/common/components/AuthorizationComponents/PermissionWrapper';
import SelectInputController from '@/common/components/FormComponents/SelectInputController';
import SimpleFormActions from '@/common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '@/common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '@/common/components/FormComponents/SwitchInputController';
import ActiveStatusTableCell from '@/common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '@/common/hooks/useUrlPagination';
import { AdminComponentCode } from '@/constants/PermissionComponentCode';
import { useUserContext } from '@/context/UserProvider';
import SimpleTableBuilder from '@/flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '@/flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '@/flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '@/flight/components/SharedLayouts/PageTitle';
import { notifyError } from '@/flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '@/flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '@/flight/helpers/validationMessageHandler';
import { scrollToForm } from '@/utilities/helperUtils';
import { validateEmail } from '@/utilities/validationUtils';

// --- local ---
import useSecurityCreate from '../../hooks/useSecurityCreate';
import useSecurityDelete from '../../hooks/useSecurityDelete';
import useSecurityUpdate from '../../hooks/useSecurityUpdate';

const Users = () => {
  const [userId, setUserId] = useState('');
  const { userData, userRefetch, companyInfo } = useUserContext();
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  //getting all users data
  const {
    isLoading: allUserLoading,
    refetch,
    data: { data: allUsers = {} } = {}
  } = useQuery(
    [
      `/api/User/GetAll?UserNameOrEmail=${searchParam}&PageNumber=${page}&PageSize=${size}`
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
      onError: (response) => {
        notifyError(response?.data?.message);
      }
    }
  );

  const filteredRoles =
    userData.roleId !== 1 ? roles.filter((role) => role.id !== 1) : roles;

  const isMultiBranch = Boolean(companyInfo?.isMultiBranch);

  const userSchema = yup
    .object()
    .shape({
      userName: yup
        .string()
        .trim()
        .required('Name is required')
        .max(200, 'Name should be less than 200 characters'),
      email: validateEmail()
        .required('Email is required')
        .max(200, 'Email should be less than 200 characters')
        .test(
          'no-gmail',
          'Gmail is not allowed',
          (value) => !value || !/@gmail\.com$/i.test(value.trim())
        ),
      roleId: isMultiBranch
        ? yup
            .string()
            .transform((p, o) => (o === '' || o == null ? null : p))
            .nullable()
        : yup
            .string()
            .transform((p, o) => (o === '' ? null : p))
            .required('Role is required')
    })
    .required();

  // user create mutation
  const { mutate: userAddMutate, isLoading: userLoading } = useSecurityCreate({
    endpoint: '/api/User/Add',
    onSuccess: () => {
      refetch();
      reset();
    }
  });
  // user update mutation
  const { mutate: userUpdateMutate, isLoading: userUpdateLoading } =
    useSecurityUpdate({
      endpoint: '/api/User/Update',
      onSuccess: ({ data }) => {
        setUserId('');
        refetch();
        reset();

        if (data?.data && userData?.id === data?.data?.id) {
          userRefetch();
        }
      }
    });

  const { data: { data: singleUsers = {} } = {} } = useQuery(
    [`/api/User/Get/${userId}`],
    {
      enabled: !!userId,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setUserId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // user submit form
  const { handleSubmit, setFocus, setValue, reset, control } = useForm({
    mode: 'all',
    resolver: yupResolver(userSchema)
  });

  const onSubmit = (data) => {
    // When Role is optional (multi-branch) and left unselected, send null.
    const payload = { ...data, roleId: data.roleId ?? null };
    if (userId) {
      userUpdateMutate({ ...payload, id: userId });
    } else {
      userAddMutate(payload);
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
      label: 'Name',
      name: 'userName',
      required: true
    },
    {
      label: 'Role',
      name: 'roleId',
      required: !isMultiBranch,
      controller: SelectInputController,
      inputProps: {
        options: filteredRoles,
        readOnly: isMultiBranch && !!userId
      }
    },
    {
      label: 'Status',
      name: 'isActive',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Active',
        inactiveText: 'Inactive'
      }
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
  const { mutate: userDeleteMutate } = useSecurityDelete({
    endpoint: '/api/User/Delete',
    onSuccess: () => {
      Swal.fire('Deleted!', 'Entry has been deleted.', 'success');
      refetch();
      reset();
      setUserId(null);
    }
  });

  // password reset mutation
  const { mutate: passwordResetMutate } = useSecurityCreate({
    endpoint: '/api/User/ResetUserPasswordByAdmin',
    onSuccess: () => {
      Swal.fire('Reset Password!', 'Password has been reset.', 'success');
      refetch();
    }
  });

  // authentication reset mutation
  const { mutate: authenticatorResetMutate } = useSecurityCreate({
    endpoint: '/api/User/ResetUserAuthenticatorByAdmin',
    onSuccess: () => {
      Swal.fire(
        'Reset Authenticator!',
        'Authenticator has been reset.',
        'success'
      );
      refetch();
    }
  });

  const userDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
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

  const authenticatorResetHandler = async (id, userName = '') => {
    if (id) {
      const { isConfirmed } = await Swal.fire({
        title: `Reset Authenticator ${!!userName && 'for ' + userName}?`,
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#9568FF',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, reset it!'
      });

      if (isConfirmed) {
        authenticatorResetMutate({ id });
      }
    }
  };

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'userName'
    },
    {
      field: 'email'
    },
    // Hidden on a multi-branch company: a user's role is not a single
    // company-wide value there, which is also why `roleId` is optional in the
    // schema and read-only on update above. Spread rather than a `&&`, so the
    // column is absent from the array entirely instead of leaving a falsy hole
    // for SimpleTableBuilder to render.
    ...(isMultiBranch
      ? []
      : [
          {
            field: 'roleName',
            headerName: 'User Role'
          }
        ]),
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'actions',
      headerClasses: 'w-10 text-center',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              onClick={() => setUserId(row?.id)}
              title="User Update"
              className="btn btn-success shadow btn-xs sharp me-1"
              disabled={row?.id === userId}>
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper
            componentCode={AdminComponentCode.UserResetPassword}>
            <button
              onClick={() => passwordResetHandler(row?.id, row?.userName)}
              className="btn btn-warning shadow btn-xs sharp me-1"
              title="Password Reset">
              <i className="fas fa-key"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper
            componentCode={AdminComponentCode.UserResetAuthenticator}>
            <button
              onClick={() => authenticatorResetHandler(row?.id, row?.userName)}
              className="btn btn-secondary shadow btn-xs sharp me-1"
              title="Authenticator Reset">
              <i className="fa-solid fa-unlock"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            <button
              className="btn btn-danger shadow btn-xs sharp"
              title="User Delete"
              onClick={() => {
                userDeleteHandler(row?.id);
              }}>
              <i className="fa fa-trash"></i>
            </button>
          </PermissionWrapper>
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
        <FormPermissionWrapper addComponentCode={AdminComponentCode.Add}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {userId ? 'Update' : 'Create'} User
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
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
        </FormPermissionWrapper>
        <PermissionWrapper componentCode={AdminComponentCode.View}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">Users List</h4>
                <TableSearchBar placeholderText="Search with User Name or Email" />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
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
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default Users;
