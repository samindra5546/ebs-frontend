// --- third-party packages ---
import React, { Fragment, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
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
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AdminComponentCode } from '@/constants/PermissionComponentCode';

// --- local ---
import AdminFormActions from '../../components/common/AdminFormActions';
import useSecurityCreate from '../../hooks/useSecurityCreate';
import useSecurityDelete from '../../hooks/useSecurityDelete';
import useSecurityUpdate from '../../hooks/useSecurityUpdate';

const roleSchema = yup.object({
  name: yup
    .string()
    .trim()
    .required('Role is required')
    .max(200, 'Role should be less than 200 characters')
});

const EMPTY_FORM = { name: '' };

const headings = [{ label: 'Role Name', key: 'name' }];

const filterFields = [
  {
    label: 'Role Name',
    name: 'name',
    type: 'text',
    placeholder: 'Search by role name'
  }
];

const Roles = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [roleId, setRoleId] = useState('');
  const [searchLayout, setSearchLayout] = useState(false);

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
  const isUpdating = !!roleId;

  const {
    isLoading: allRolesLoading,
    refetch,
    data: { data: allRoles = {} } = {}
  } = useQuery(
    [
      `/api/Role/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      enabled: hasViewPermission,
      // A delete that empties the last page steps back to the one before.
      onSuccess: ({ data }) => rollbackPageByRecords(data?.totalRecords)
    }
  );

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(roleSchema),
    defaultValues: EMPTY_FORM
  });

  const closeForm = () => {
    setIsFormOpen(false);
    setRoleId('');
    reset(EMPTY_FORM);
  };

  const { data: { data: singleRoleData } = {}, isFetching: singleRoleLoading } =
    useQuery([`/api/Role/Get/${roleId}`], {
      enabled: isUpdating,
      onSuccess: ({ data }) => reset({ name: data?.name ?? '' }),
      onError: (error) => {
        errorMessageHandler(error);
        closeForm();
      }
    });

  const onSaved = () => {
    closeForm();
    refetch();
  };

  const { mutate: roleAddMutate, isLoading: roleAddLoading } =
    useSecurityCreate({ endpoint: '/api/Role/Add', onSuccess: onSaved });

  const { mutate: roleUpdateMutate, isLoading: roleUpdateLoading } =
    useSecurityUpdate({ endpoint: '/api/Role/Update', onSuccess: onSaved });

  const { mutate: roleDeleteMutate, isLoading: roleDeleteLoading } =
    useSecurityDelete({ endpoint: '/api/Role/Delete', onSuccess: refetch });

  const onSubmit = (data) => {
    if (isUpdating) {
      roleUpdateMutate({ id: roleId, name: data.name });
    } else {
      roleAddMutate(data);
    }
  };

  const handleAdd = () => {
    setRoleId('');
    reset(EMPTY_FORM);
    setSearchLayout(false);
    setIsFormOpen(true);
  };

  const handleEdit = (row) => {
    setRoleId(row?.id);
    setSearchLayout(false);
    setIsFormOpen(true);
  };

  const handleDelete = (row) => {
    if (!row?.id) return;
    deleteConfirmation().then(({ isConfirmed }) => {
      if (!isConfirmed) return;
      if (row.id === roleId) closeForm();
      roleDeleteMutate(row.id);
    });
  };

  const handleFormReset = () =>
    reset(isUpdating ? { name: singleRoleData?.name ?? '' } : EMPTY_FORM);

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AdminComponentCode.Update,
      disableHandler: (row) => row?.id === roleId
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AdminComponentCode.Delete,
      disableHandler: () => roleDeleteLoading
    }
  ];

  return (
    <Fragment>
      <AccPageTitle activeMenu="Roles" motherMenu="User Management" />

      <div className="card">
        <CommonCardHeader
          title={
            isFormOpen ? `${isUpdating ? 'Update' : 'Add'} Role` : 'Roles List'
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
            {isUpdating && singleRoleLoading ? (
              <Loading />
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="row">
                  <div className="col-12 col-md-6 col-xl-4">
                    <CommonInputFields
                      name="name"
                      label="Role Name"
                      type="text"
                      placeholder="Enter role name"
                      required
                      floatingLabel
                      control={control}
                      errors={errors}
                    />
                  </div>
                </div>
                <AdminFormActions
                  isUpdating={isUpdating}
                  isSaving={roleAddLoading || roleUpdateLoading}
                  onReset={handleFormReset}
                  testIdPrefix="role-form"
                />
              </form>
            )}
          </div>
        )}

        {searchLayout && hasViewPermission && (
          <CommonFilterFields
            fields={filterFields}
            searchValues={{ name: searchParam }}
            getSearchFieldsValue={(values) => setSearch(values?.name ?? '')}
            refetch={refetch}
          />
        )}

        <div className="card-body">
          {hasViewPermission ? (
            <CommonTable
              headings={headings}
              data={allRoles}
              isLoading={allRolesLoading}
              actionIcons={actionIcons}
              page={page}
              setPage={setPage}
              size={size}
              setSize={setSize}
              highlightedRow={roleId}
              testId="role-table"
            />
          ) : (
            <UnauthorizedError />
          )}
        </div>
      </div>
    </Fragment>
  );
};

export default Roles;
