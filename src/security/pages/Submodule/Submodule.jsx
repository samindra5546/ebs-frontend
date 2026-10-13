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

const submoduleSchema = yup.object({
  name: yup
    .string()
    .trim()
    .required('Submodule name is required')
    .max(200, 'Submodule name should be less than 200 characters'),
  moduleId: yup.string().required('Please choose module')
});

const EMPTY_FORM = { name: '', moduleId: '' };

const toFormValues = (submodule) => ({
  name: submodule?.name ?? '',
  moduleId: submodule?.moduleId ?? ''
});

const headings = [
  { label: 'Submodule Name', key: 'name' },
  { label: 'Module Name', key: 'moduleName' }
];

const filterFields = [
  {
    label: 'Submodule Name',
    name: 'name',
    type: 'text',
    placeholder: 'Search by submodule name'
  }
];

const Submodule = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [submoduleId, setSubmoduleId] = useState('');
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
  const isUpdating = !!submoduleId;

  const {
    data: { data: allSubmodules } = {},
    isLoading: allSubmodulesLoading,
    refetch
  } = useQuery(
    [
      `/api/Submodule/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      enabled: hasViewPermission,
      // A delete that empties the last page steps back to the one before.
      onSuccess: ({ data }) => rollbackPageByRecords(data?.totalRecords)
    }
  );

  const { data: { data: modules = [] } = {}, isLoading: modulesLoading } =
    useQuery([`/api/Module/DropdownForModules`], { enabled: isFormOpen });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(submoduleSchema),
    defaultValues: EMPTY_FORM
  });

  const closeForm = () => {
    setIsFormOpen(false);
    setSubmoduleId('');
    reset(EMPTY_FORM);
  };

  const {
    data: { data: singleSubmodule } = {},
    isFetching: singleSubmoduleLoading
  } = useQuery([`/api/Submodule/Get/${submoduleId}`], {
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

  const { mutate: submoduleAddMutate, isLoading: submoduleAddLoading } =
    useSecurityCreate({ endpoint: '/api/Submodule/Add', onSuccess: onSaved });

  const { mutate: submoduleUpdateMutate, isLoading: submoduleUpdateLoading } =
    useSecurityUpdate({
      endpoint: '/api/Submodule/Update',
      onSuccess: onSaved
    });

  const { mutate: submoduleDeleteMutate, isLoading: submoduleDeleteLoading } =
    useSecurityDelete({
      endpoint: '/api/Submodule/Delete',
      onSuccess: refetch
    });

  const onSubmit = (data) => {
    if (isUpdating) {
      submoduleUpdateMutate({ id: submoduleId, ...data });
    } else {
      submoduleAddMutate(data);
    }
  };

  const handleAdd = () => {
    setSubmoduleId('');
    reset(EMPTY_FORM);
    setSearchLayout(false);
    setIsFormOpen(true);
  };

  const handleEdit = (row) => {
    setSubmoduleId(row?.id);
    setSearchLayout(false);
    setIsFormOpen(true);
  };

  const handleDelete = (row) => {
    if (!row?.id) return;
    deleteConfirmation().then(({ isConfirmed }) => {
      if (!isConfirmed) return;
      if (row.id === submoduleId) closeForm();
      submoduleDeleteMutate(row.id);
    });
  };

  const handleFormReset = () =>
    reset(isUpdating ? toFormValues(singleSubmodule) : EMPTY_FORM);

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AdminComponentCode.Update,
      disableHandler: (row) => row?.id === submoduleId
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AdminComponentCode.Delete,
      disableHandler: () => submoduleDeleteLoading
    }
  ];

  return (
    <Fragment>
      <AccPageTitle activeMenu="Submodule" motherMenu="Configuration" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={
                isFormOpen
                  ? `${isUpdating ? 'Update' : 'Create'} Submodule`
                  : 'Submodule List'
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
                {isUpdating && singleSubmoduleLoading ? (
                  <Loading />
                ) : (
                  <form onSubmit={handleSubmit(onSubmit)} noValidate>
                    <div className="row">
                      <div className="col-12 col-md-6 col-xl-4">
                        <CommonInputFields
                          name="name"
                          label="Submodule Name"
                          type="text"
                          placeholder="Enter submodule name"
                          required
                          floatingLabel
                          control={control}
                          errors={errors}
                        />
                      </div>
                      <div className="col-12 col-md-6 col-xl-4">
                        <CommonInputFields
                          name="moduleId"
                          label="Module Name"
                          type="searchableDropdown"
                          placeholder="Select module"
                          options={modules ?? []}
                          isLoading={modulesLoading}
                          optionMaxWidth="400px"
                          required
                          floatingLabel
                          control={control}
                          errors={errors}
                        />
                      </div>
                    </div>
                    <AdminFormActions
                      isUpdating={isUpdating}
                      isSaving={submoduleAddLoading || submoduleUpdateLoading}
                      onReset={handleFormReset}
                      testIdPrefix="submodule-form"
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
                  data={allSubmodules}
                  isLoading={allSubmodulesLoading}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  highlightedRow={submoduleId}
                  testId="submodule-table"
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Submodule;
