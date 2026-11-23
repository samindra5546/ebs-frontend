// --- third-party packages ---
import React, { Fragment, useMemo, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import { useSearchParams } from 'react-router-dom';
import * as yup from 'yup';

// --- other modules ---
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonTable from '@accounting/components/common/CommonTable';
import Loading from '@accounting/components/common/Loading';
import errorMessageHandler from '@accounting/hooks/errorMessageHandler';
import useGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useAccUrlPagination from '@accounting/hooks/useAccUrlPagination';
import { buildQueryString } from '@accounting/utils/commonFunc';
import { deleteConfirmation } from '@accounting/utils/confirmations';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AdminComponentCode } from '@/constants/PermissionComponentCode';

// --- local ---
import AdminFormActions from '../../components/common/AdminFormActions';
import useSecurityCreate from '../../hooks/useSecurityCreate';
import useSecurityDelete from '../../hooks/useSecurityDelete';
import useSecurityUpdate from '../../hooks/useSecurityUpdate';

// Auth service (AUTH_ADMIN_BASE_URL) - the security hooks and the root query
// client's default fetcher both go through securityAPI.
const ENDPOINT = {
  GET_ALL: '/api/UserDepartmentAssignment/GetAll',
  GET: '/api/UserDepartmentAssignment/Get',
  ADD: '/api/UserDepartmentAssignment/Add',
  UPDATE: '/api/UserDepartmentAssignment/Update',
  DELETE: '/api/UserDepartmentAssignment/Delete'
};

// The two pickers come from the ACCOUNTING service: the auth service has no
// user or department dropdown. Same sources as User Branch (users) and the
// requisition filters (departments).
const USER_DROPDOWN_URL = ACCOUNTING_API.GetDropdownForUsers;
const DEPARTMENT_DROPDOWN_URL = ACCOUNTING_API.DEPARTMENT_INFO_DROPDOWN;

const assignmentSchema = yup.object({
  userId: yup.string().nullable().required('User is required'),
  departmentId: yup.string().nullable().required('Department is required')
});

const EMPTY_FORM = { userId: '', departmentId: '' };

const toFormValues = (assignment) => ({
  userId: assignment?.userId ?? '',
  departmentId: assignment?.departmentId ?? ''
});

// GUIDs can come back in different cases from the two services.
const idKey = (id) => String(id ?? '').toLowerCase();

const toNameLookup = (options) =>
  new Map(options.map((option) => [idKey(option.id), option.name]));

const UserDepartment = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [assignmentId, setAssignmentId] = useState('');
  const [searchLayout, setSearchLayout] = useState(false);

  const { hasViewPermission, hasAddPermission } = useAccessPermission();
  const { page, size, setPage, setSize, rollbackPageByRecords } =
    useAccUrlPagination();
  const isUpdating = !!assignmentId;

  // Filters live in the URL beside page/size, so they survive a refresh.
  const [queryParams, setQueryParams] = useSearchParams();
  const filterUserId = queryParams.get('userId') ?? '';
  const filterDepartmentId = queryParams.get('departmentId') ?? '';
  const searchValues = useMemo(
    () => ({ userId: filterUserId, departmentId: filterDepartmentId }),
    [filterUserId, filterDepartmentId]
  );

  const setFilters = (values) => {
    const userId = values?.userId ?? '';
    const departmentId = values?.departmentId ?? '';
    // The filter panel submits its current values once on open - don't send
    // the user back to page 1 when nothing changed.
    if (userId === filterUserId && departmentId === filterDepartmentId) return;

    setQueryParams((params) => {
      Object.entries({ userId, departmentId }).forEach(([key, value]) =>
        value ? params.set(key, value) : params.delete(key)
      );
      params.set('page', 1);
      return params;
    });
  };

  const listUrl = `${ENDPOINT.GET_ALL}?${buildQueryString({
    UserId: filterUserId,
    DepartmentId: filterDepartmentId,
    PageNumber: page,
    PageSize: size
  })}`;

  const {
    isLoading: allAssignmentsLoading,
    refetch,
    data: { data: allAssignments = {} } = {}
  } = useQuery([listUrl], {
    enabled: hasViewPermission,
    // A delete that empties the last page steps back to the one before.
    onSuccess: ({ data }) => rollbackPageByRecords(data?.totalRecords)
  });

  // Needed by the form, the filter panel and the table's name columns.
  const needsDropdowns = hasViewPermission || isFormOpen;
  const { data: userDropdown, isLoading: usersLoading } = useGET(
    USER_DROPDOWN_URL,
    null,
    needsDropdowns
  );
  const { data: departmentDropdown, isLoading: departmentsLoading } = useGET(
    DEPARTMENT_DROPDOWN_URL,
    null,
    needsDropdowns
  );

  // Same label as User Branch's user picker.
  const userOptions = useMemo(
    () =>
      (userDropdown?.data ?? []).map((user) => ({
        id: user?.id,
        name: user?.code ? `${user?.name} <${user?.code}>` : user?.name
      })),
    [userDropdown]
  );

  const departmentOptions = useMemo(
    () =>
      (departmentDropdown?.data ?? []).map((department) => ({
        id: department?.id,
        name: department?.name
      })),
    [departmentDropdown]
  );

  const userNames = useMemo(() => toNameLookup(userOptions), [userOptions]);
  const departmentNames = useMemo(
    () => toNameLookup(departmentOptions),
    [departmentOptions]
  );

  // GetAll's row shape is not in swagger: names are resolved from the
  // dropdowns by id, falling back to name fields the row may carry (e.g. a
  // user no longer in the dropdown).
  const headings = useMemo(
    () => [
      {
        label: 'User',
        key: 'userId',
        render: (userId, row) =>
          userNames.get(idKey(userId)) ?? row?.userName ?? '-'
      },
      {
        label: 'Department',
        key: 'departmentId',
        render: (departmentId, row) =>
          departmentNames.get(idKey(departmentId)) ?? row?.departmentName ?? '-'
      }
    ],
    [userNames, departmentNames]
  );

  const filterFields = useMemo(
    () => [
      {
        label: 'User',
        name: 'userId',
        placeholder: 'Select user',
        isSearchable: true,
        isClearable: true,
        options: userOptions
      },
      {
        label: 'Department',
        name: 'departmentId',
        placeholder: 'Select department',
        isSearchable: true,
        isClearable: true,
        options: departmentOptions
      }
    ],
    [userOptions, departmentOptions]
  );

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(assignmentSchema),
    defaultValues: EMPTY_FORM
  });

  const closeForm = () => {
    setIsFormOpen(false);
    setAssignmentId('');
    reset(EMPTY_FORM);
  };

  const {
    data: { data: singleAssignment } = {},
    isFetching: singleAssignmentLoading
  } = useQuery([`${ENDPOINT.GET}/${assignmentId}`], {
    enabled: isUpdating,
    onSuccess: ({ data }) => reset(toFormValues(data)),
    onError: (error) => {
      errorMessageHandler(error);
      closeForm();
    }
  });

  const onSaved = () => {
    closeForm();
    refetch();
  };

  const { mutate: addMutate, isLoading: addLoading } = useSecurityCreate({
    endpoint: ENDPOINT.ADD,
    onSuccess: onSaved
  });

  const { mutate: updateMutate, isLoading: updateLoading } = useSecurityUpdate({
    endpoint: ENDPOINT.UPDATE,
    onSuccess: onSaved
  });

  const { mutate: deleteMutate, isLoading: deleteLoading } = useSecurityDelete({
    endpoint: ENDPOINT.DELETE,
    onSuccess: refetch
  });

  // Both DTOs are additionalProperties: false - send exactly these keys.
  const onSubmit = ({ userId, departmentId }) => {
    if (isUpdating) {
      updateMutate({ id: assignmentId, userId, departmentId });
    } else {
      addMutate({ userId, departmentId });
    }
  };

  const handleAdd = () => {
    setAssignmentId('');
    reset(EMPTY_FORM);
    setSearchLayout(false);
    setIsFormOpen(true);
  };

  const handleEdit = (row) => {
    setAssignmentId(row?.id);
    setSearchLayout(false);
    setIsFormOpen(true);
  };

  const handleDelete = (row) => {
    if (!row?.id) return;
    deleteConfirmation().then(({ isConfirmed }) => {
      if (!isConfirmed) return;
      if (row.id === assignmentId) closeForm();
      deleteMutate(row.id);
    });
  };

  const handleFormReset = () =>
    reset(isUpdating ? toFormValues(singleAssignment) : EMPTY_FORM);

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AdminComponentCode.Update,
      disableHandler: (row) => row?.id === assignmentId
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AdminComponentCode.Delete,
      disableHandler: () => deleteLoading
    }
  ];

  return (
    <Fragment>
      <AccPageTitle activeMenu="User Department" motherMenu="User Management" />

      <div className="card">
        <CommonCardHeader
          title={
            isFormOpen
              ? `${isUpdating ? 'Update' : 'Add'} User Department`
              : 'User Department List'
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
            {isUpdating && singleAssignmentLoading ? (
              <Loading />
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="row">
                  <div className="col-12 col-md-6 col-xl-4">
                    <CommonInputFields
                      name="userId"
                      label="User"
                      type="searchableDropdown"
                      placeholder="Select user"
                      required
                      options={userOptions}
                      isLoading={usersLoading}
                      optionMaxWidth="400px"
                      floatingLabel
                      control={control}
                      errors={errors}
                    />
                  </div>
                  <div className="col-12 col-md-6 col-xl-4">
                    <CommonInputFields
                      name="departmentId"
                      label="Department"
                      type="searchableDropdown"
                      placeholder="Select department"
                      required
                      options={departmentOptions}
                      isLoading={departmentsLoading}
                      optionMaxWidth="400px"
                      floatingLabel
                      control={control}
                      errors={errors}
                    />
                  </div>
                </div>
                <AdminFormActions
                  isUpdating={isUpdating}
                  isSaving={addLoading || updateLoading}
                  onReset={handleFormReset}
                  testIdPrefix="user-department-form"
                />
              </form>
            )}
          </div>
        )}

        {searchLayout && hasViewPermission && (
          <CommonFilterFields
            fields={filterFields}
            searchValues={searchValues}
            getSearchFieldsValue={setFilters}
            refetch={refetch}
          />
        )}

        <div className="card-body">
          {hasViewPermission ? (
            <CommonTable
              headings={headings}
              data={allAssignments}
              isLoading={allAssignmentsLoading}
              actionIcons={actionIcons}
              page={page}
              setPage={setPage}
              size={size}
              setSize={setSize}
              highlightedRow={assignmentId}
              testId="user-department-table"
            />
          ) : (
            <UnauthorizedError />
          )}
        </div>
      </div>
    </Fragment>
  );
};

export default UserDepartment;
