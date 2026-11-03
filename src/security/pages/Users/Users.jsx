// --- third-party packages ---
import React, { Fragment, useMemo, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import {
  MdDelete,
  MdKey,
  MdLockReset,
  MdModeEditOutline
} from 'react-icons/md';
import * as yup from 'yup';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonTable from '@accounting/components/common/CommonTable';
import Loading from '@accounting/components/common/Loading';
import errorMessageHandler from '@accounting/hooks/errorMessageHandler';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useAccUrlPagination from '@accounting/hooks/useAccUrlPagination';
import { deleteConfirmation } from '@accounting/utils/confirmations';
import { checkForConfirmation } from '@accounting/utils/other-text';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AdminComponentCode } from '@/constants/PermissionComponentCode';
import { useUserContext } from '@/context/UserProvider';
import { validateEmail } from '@/utilities/validationUtils';

// --- local ---
import AdminFormActions from '../../components/common/AdminFormActions';
import StatusBadge from '../../components/common/StatusBadge';
import toUserFormData from '../../helpers/userFormData';
import useSecurityCreate from '../../hooks/useSecurityCreate';
import useSecurityDelete from '../../hooks/useSecurityDelete';
import useSecurityUpdate from '../../hooks/useSecurityUpdate';
import UserPictureFields from './UserPictureFields';

// A new crop (File) per picture, or a flag to drop the saved one on update.
// Neither set keeps what is saved.
const NO_PICTURE_CHANGES = {
  profilePicture: null,
  removeProfilePicture: false,
  coverPicture: null,
  removeCoverPicture: false
};

const EMPTY_FORM = {
  email: '',
  userName: '',
  roleId: '',
  isActive: true,
  ...NO_PICTURE_CHANGES
};

const toFormValues = (user) => ({
  email: user?.email ?? '',
  userName: user?.userName ?? '',
  roleId: user?.roleId ?? '',
  isActive: user?.isActive ?? true,
  ...NO_PICTURE_CHANGES
});

const filterFields = [
  {
    label: 'User Name or Email',
    name: 'search',
    type: 'text',
    placeholder: 'Search with user name or email'
  }
];

const buildUserSchema = (isMultiBranch) =>
  yup.object({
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
    // A multi-branch company assigns roles per branch (User Branch), so the
    // user-level role is optional there.
    roleId: isMultiBranch
      ? yup
          .string()
          .transform((p, o) => (o === '' || o == null ? null : p))
          .nullable()
      : yup
          .string()
          .transform((p, o) => (o === '' ? null : p))
          .required('Role is required'),
    // Set by the crop dialog, which already limits type and size.
    profilePicture: yup.mixed().nullable(),
    removeProfilePicture: yup.boolean(),
    coverPicture: yup.mixed().nullable(),
    removeCoverPicture: yup.boolean()
  });

const Users = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [userId, setUserId] = useState('');
  const [searchLayout, setSearchLayout] = useState(false);

  const { userData, userRefetch, companyInfo } = useUserContext();
  const { hasViewPermission, hasAddPermission } = useAccessPermission();
  const {
    page,
    size,
    searchParam,
    setPage,
    setSize,
    setSearch,
    rollbackPageByRecords
  } = useAccUrlPagination();
  const isUpdating = !!userId;
  const isMultiBranch = Boolean(companyInfo?.isMultiBranch);

  const {
    isLoading: allUserLoading,
    refetch,
    data: { data: allUsers = {} } = {}
  } = useQuery(
    [
      `/api/User/GetAll?UserNameOrEmail=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      enabled: hasViewPermission,
      // A delete that empties the last page steps back to the one before.
      onSuccess: ({ data }) => rollbackPageByRecords(data?.totalRecords)
    }
  );

  const { data: { data: roles = [] } = {}, isLoading: rolesLoading } = useQuery(
    [`/api/Role/DropdownForRoles`],
    {
      enabled: isFormOpen,
      onError: errorMessageHandler
    }
  );

  // Only a super admin (role 1) may hand out the super admin role.
  const filteredRoles = useMemo(
    () =>
      userData?.roleId !== 1
        ? (roles ?? []).filter((role) => role.id !== 1)
        : (roles ?? []),
    [roles, userData?.roleId]
  );

  const userSchema = useMemo(
    () => buildUserSchema(isMultiBranch),
    [isMultiBranch]
  );

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(userSchema),
    defaultValues: EMPTY_FORM
  });

  const closeForm = () => {
    setIsFormOpen(false);
    setUserId('');
    reset(EMPTY_FORM);
  };

  const { data: { data: singleUser } = {}, isFetching: singleUserLoading } =
    useQuery([`/api/User/Get/${userId}`], {
      enabled: isUpdating,
      onSuccess: ({ data }) => reset(toFormValues(data)),
      onError: (error) => {
        errorMessageHandler(error);
        closeForm();
      }
    });

  const { mutate: userAddMutate, isLoading: userAddLoading } =
    useSecurityCreate({
      endpoint: '/api/User/Add',
      isMultiPart: true,
      onSuccess: () => {
        closeForm();
        refetch();
      }
    });

  const { mutate: userUpdateMutate, isLoading: userUpdateLoading } =
    useSecurityUpdate({
      endpoint: '/api/User/Update',
      isMultiPart: true,
      onSuccess: ({ data }, formData) => {
        closeForm();
        refetch();
        // Editing yourself changes what the header, permissions, landing page
        // and profile show. Falls back to the id that was sent, in case the
        // response does not echo the user back.
        const editedId = data?.data?.id ?? formData?.get?.('Id');
        if (editedId && editedId === userData?.id) {
          userRefetch();
        }
      }
    });

  const { mutate: userDeleteMutate, isLoading: userDeleteLoading } =
    useSecurityDelete({ endpoint: '/api/User/Delete', onSuccess: refetch });

  const { mutate: passwordResetMutate, isLoading: passwordResetLoading } =
    useSecurityCreate({
      endpoint: '/api/User/ResetUserPasswordByAdmin',
      onSuccess: refetch
    });

  const {
    mutate: authenticatorResetMutate,
    isLoading: authenticatorResetLoading
  } = useSecurityCreate({
    endpoint: '/api/User/ResetUserAuthenticatorByAdmin',
    onSuccess: refetch
  });

  const onSubmit = (data) => {
    if (isUpdating) {
      userUpdateMutate(toUserFormData(data, userId));
    } else {
      userAddMutate(toUserFormData(data));
    }
  };

  const handleAdd = () => {
    setUserId('');
    reset(EMPTY_FORM);
    setSearchLayout(false);
    setIsFormOpen(true);
  };

  const handleEdit = (row) => {
    setUserId(row?.id);
    setSearchLayout(false);
    setIsFormOpen(true);
  };

  const handleDelete = (row) => {
    if (!row?.id) return;
    deleteConfirmation().then(({ isConfirmed }) => {
      if (!isConfirmed) return;
      if (row.id === userId) closeForm();
      userDeleteMutate(row.id);
    });
  };

  const confirmReset = (what, row) =>
    checkForConfirmation({
      title: `Reset ${what}${row?.userName ? ` for ${row.userName}` : ''}?`,
      msg: "You won't be able to revert this!",
      isWarning: true,
      confirmButtonText: 'Yes, reset it!'
    });

  const handlePasswordReset = async (row) => {
    if (row?.id && (await confirmReset('Password', row))) {
      passwordResetMutate({ id: row.id });
    }
  };

  const handleAuthenticatorReset = async (row) => {
    if (row?.id && (await confirmReset('Authenticator', row))) {
      authenticatorResetMutate({ id: row.id });
    }
  };

  const handleFormReset = () =>
    reset(isUpdating ? toFormValues(singleUser) : EMPTY_FORM);

  const headings = [
    { label: 'User Name', key: 'userName' },
    { label: 'Email', key: 'email' },
    // Hidden on a multi-branch company: a user's role is not a single
    // company-wide value there, which is also why `roleId` is optional in
    // the schema and read-only on update.
    ...(isMultiBranch ? [] : [{ label: 'User Role', key: 'roleName' }]),
    {
      label: 'Status',
      key: 'isActive',
      className: 'text-center',
      style: { width: '8rem' },
      render: (value) => <StatusBadge isActive={value} />
    }
  ];

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AdminComponentCode.Update,
      disableHandler: (row) => row?.id === userId
    },
    {
      icon: <MdKey color="white" size={16} />,
      handler: handlePasswordReset,
      bgColor: 'btn-info',
      tooltip: 'Reset password',
      componentCode: AdminComponentCode.UserResetPassword,
      disableHandler: () => passwordResetLoading
    },
    {
      icon: <MdLockReset color="var(--btn-secondary-text)" size={16} />,
      handler: handleAuthenticatorReset,
      bgColor: 'btn-secondary',
      tooltip: 'Reset authenticator',
      componentCode: AdminComponentCode.UserResetAuthenticator,
      disableHandler: () => authenticatorResetLoading
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AdminComponentCode.Delete,
      disableHandler: () => userDeleteLoading
    }
  ];

  return (
    <Fragment>
      <AccPageTitle activeMenu="User" motherMenu="User Management" />

      <div className="card">
        <CommonCardHeader
          title={
            isFormOpen
              ? `${isUpdating ? 'Update' : 'Create'} User`
              : 'Users List'
          }
          addbtn={isFormOpen}
          handleAdd={handleAdd}
          handleClose={closeForm}
          searchlayout={searchLayout}
          setSearchLayout={setSearchLayout}
          refetch={refetch}
          disabledAdd={!hasAddPermission}
          disabledFilter={!hasViewPermission}
        />

        {isFormOpen && (
          <div className="card-body border-bottom">
            {isUpdating && singleUserLoading ? (
              <Loading />
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="row">
                  <div className="col-12 col-xl-5">
                    <UserPictureFields
                      control={control}
                      savedProfileImage={
                        isUpdating ? singleUser?.profileImage : null
                      }
                      savedCoverImage={
                        isUpdating ? singleUser?.coverImage : null
                      }
                    />
                  </div>
                  <div className="col-12 col-xl-7">
                    <div className="row">
                      <div className="col-12 col-md-6">
                        <CommonInputFields
                          name="email"
                          label="Email"
                          type="text"
                          inputMode="email"
                          placeholder="name@company.com"
                          required
                          floatingLabel
                          control={control}
                          errors={errors}
                        />
                      </div>
                      <div className="col-12 col-md-6">
                        <CommonInputFields
                          name="userName"
                          label="Name"
                          type="text"
                          placeholder="Enter full name"
                          required
                          floatingLabel
                          control={control}
                          errors={errors}
                        />
                      </div>
                      <div className="col-12 col-md-6">
                        <CommonInputFields
                          name="roleId"
                          label="Role"
                          type="searchableDropdown"
                          placeholder="Select role"
                          required={!isMultiBranch}
                          isClearable={isMultiBranch}
                          readOnly={isMultiBranch && isUpdating}
                          options={filteredRoles}
                          isLoading={rolesLoading}
                          optionMaxWidth="400px"
                          floatingLabel
                          control={control}
                          errors={errors}
                        />
                      </div>
                      <div className="col-12 col-md-6">
                        <CommonInputFields
                          name="isActive"
                          label="Status"
                          type="status"
                          floatingLabel
                          control={control}
                          errors={errors}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <AdminFormActions
                  isUpdating={isUpdating}
                  isSaving={userAddLoading || userUpdateLoading}
                  onReset={handleFormReset}
                  testIdPrefix="user-form"
                />
              </form>
            )}
          </div>
        )}

        {searchLayout && hasViewPermission && (
          <CommonFilterFields
            fields={filterFields}
            searchValues={{ search: searchParam }}
            getSearchFieldsValue={(values) => setSearch(values?.search ?? '')}
            refetch={refetch}
          />
        )}

        <div className="card-body">
          {hasViewPermission ? (
            <CommonTable
              headings={headings}
              data={allUsers}
              isLoading={allUserLoading}
              actionIcons={actionIcons}
              page={page}
              setPage={setPage}
              size={size}
              setSize={setSize}
              highlightedRow={userId}
              testId="user-table"
            />
          ) : (
            <UnauthorizedError />
          )}
        </div>
      </div>
    </Fragment>
  );
};

export default Users;
