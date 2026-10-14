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

const moduleSchema = yup.object({
  name: yup
    .string()
    .trim()
    .required('Module name is required')
    .max(200, 'Module name should be less than 200 characters')
});

const EMPTY_FORM = { name: '' };

const headings = [{ label: 'Module Name', key: 'name' }];

const filterFields = [
  {
    label: 'Module Name',
    name: 'name',
    type: 'text',
    placeholder: 'Search by module name'
  }
];

const Modules = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [moduleId, setModuleId] = useState('');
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
  const isUpdating = !!moduleId;

  const {
    data: { data: allModules } = {},
    isLoading: allModulesLoading,
    refetch
  } = useQuery(
    [
      `/api/Module/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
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
    resolver: yupResolver(moduleSchema),
    defaultValues: EMPTY_FORM
  });

  const closeForm = () => {
    setIsFormOpen(false);
    setModuleId('');
    reset(EMPTY_FORM);
  };

  // The update body is the stored module with the form's fields on top, so
  // the record is read in full rather than rebuilt from the list row.
  const { data: { data: singleModule } = {}, isFetching: singleModuleLoading } =
    useQuery([`/api/Module/Get/${moduleId}`], {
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

  const { mutate: moduleAddMutate, isLoading: moduleAddLoading } =
    useSecurityCreate({ endpoint: '/api/Module/Add', onSuccess: onSaved });

  const { mutate: moduleUpdateMutate, isLoading: moduleUpdateLoading } =
    useSecurityUpdate({ endpoint: '/api/Module/Update', onSuccess: onSaved });

  const { mutate: moduleDeleteMutate, isLoading: moduleDeleteLoading } =
    useSecurityDelete({ endpoint: '/api/Module/Delete', onSuccess: refetch });

  const onSubmit = (data) => {
    if (isUpdating) {
      moduleUpdateMutate({ ...singleModule, ...data });
    } else {
      moduleAddMutate(data);
    }
  };

  const handleAdd = () => {
    setModuleId('');
    reset(EMPTY_FORM);
    setSearchLayout(false);
    setIsFormOpen(true);
  };

  const handleEdit = (row) => {
    setModuleId(row?.id);
    setSearchLayout(false);
    setIsFormOpen(true);
  };

  const handleDelete = (row) => {
    if (!row?.id) return;
    deleteConfirmation().then(({ isConfirmed }) => {
      if (!isConfirmed) return;
      if (row.id === moduleId) closeForm();
      moduleDeleteMutate(row.id);
    });
  };

  const handleFormReset = () =>
    reset(isUpdating ? { name: singleModule?.name ?? '' } : EMPTY_FORM);

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AdminComponentCode.Update,
      disableHandler: (row) => row?.id === moduleId
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AdminComponentCode.Delete,
      disableHandler: () => moduleDeleteLoading
    }
  ];

  return (
    <Fragment>
      <AccPageTitle activeMenu="Module" motherMenu="Configuration" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={
                isFormOpen
                  ? `${isUpdating ? 'Update' : 'Create'} Module`
                  : 'Module List'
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
                {isUpdating && singleModuleLoading ? (
                  <Loading />
                ) : (
                  <form onSubmit={handleSubmit(onSubmit)} noValidate>
                    <div className="row">
                      <div className="col-12 col-md-6 col-xl-4">
                        <CommonInputFields
                          name="name"
                          label="Module Name"
                          type="text"
                          placeholder="Enter module name"
                          required
                          floatingLabel
                          control={control}
                          errors={errors}
                        />
                      </div>
                    </div>
                    <AdminFormActions
                      isUpdating={isUpdating}
                      isSaving={moduleAddLoading || moduleUpdateLoading}
                      onReset={handleFormReset}
                      testIdPrefix="module-form"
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
                  data={allModules}
                  isLoading={allModulesLoading}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  highlightedRow={moduleId}
                  testId="module-table"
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

export default Modules;
