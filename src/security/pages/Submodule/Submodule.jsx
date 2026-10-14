// --- third-party packages ---
import React, { Fragment, useMemo, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import {
  MdAdd,
  MdDelete,
  MdDescription,
  MdFolderOpen,
  MdModeEditOutline
} from 'react-icons/md';
import * as yup from 'yup';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import Loading from '@accounting/components/common/Loading';
import errorMessageHandler from '@accounting/hooks/errorMessageHandler';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { deleteConfirmation } from '@accounting/utils/confirmations';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

// --- local ---
import AdminFormActions from '../../components/common/AdminFormActions';
import useSecurityCreate from '../../hooks/useSecurityCreate';
import useSecurityDelete from '../../hooks/useSecurityDelete';
import useSecurityUpdate from '../../hooks/useSecurityUpdate';
import treeStyles from '../../components/common/treeTable.module.css';

// The list is grouped by module on the client, so it needs every submodule,
// not one page of them. GetAll takes only Name/PageNumber/PageSize/Skip (no
// "all" flag, no module filter), so one page this large holds the lot.
const ALL_SUBMODULES_PAGE_SIZE = 5000;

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

/**
 * One row per module with its submodules as children. Modules come from the
 * module dropdown so a module with no submodules yet still shows (and can be
 * added to). A submodule whose module is not in that list is still shown,
 * under its own `moduleName`, rather than dropped.
 */
const buildModuleTree = (modules, submodules) => {
  const groups = new Map(
    modules.map((module) => [
      module.id,
      { id: module.id, name: module.name, isModule: true, children: [] }
    ])
  );
  const moduleIdByName = new Map(
    modules.map((module) => [module.name, module.id])
  );

  submodules.forEach((submodule) => {
    const moduleId =
      submodule?.moduleId ?? moduleIdByName.get(submodule?.moduleName);
    const key = groups.has(moduleId)
      ? moduleId
      : `unlisted-${submodule?.moduleName ?? ''}`;

    if (!groups.has(key)) {
      groups.set(key, {
        id: key,
        name: submodule?.moduleName || 'Unknown module',
        isModule: true,
        isUnlisted: true,
        children: []
      });
    }
    groups.get(key).children.push({ ...submodule, isModule: false });
  });

  return [...groups.values()];
};

const rowIcon = (row) =>
  row?.isModule ? (
    <MdFolderOpen className="me-1 text-muted" aria-label="Module" />
  ) : (
    <MdDescription className="me-1 text-muted" aria-label="Submodule" />
  );

const columns = [
  {
    header: 'Module / Submodule',
    accessorKey: 'name',
    size: 420,
    enableSorting: false,
    // DataTable draws this column itself: a chevron on modules that have
    // submodules, `leafIcon` on the rest.
    meta: { leafIcon: rowIcon }
  },
  {
    // A module's own submodules; a submodule has none.
    header: 'Submodules',
    id: 'submoduleCount',
    accessorFn: (row) => row?.children?.length ?? 0,
    size: 120,
    enableSorting: false,
    enableColumnFilter: false,
    meta: { align: 'center' },
    cell: (info) => (info.row.original?.isModule ? info.getValue() : '-')
  }
];

const Submodule = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [submoduleId, setSubmoduleId] = useState('');

  const {
    hasViewPermission,
    hasAddPermission,
    hasUpdatePermission,
    hasDeletePermission
  } = useAccessPermission();
  const isUpdating = !!submoduleId;

  const {
    data: { data: allSubmodules } = {},
    isLoading: allSubmodulesLoading,
    refetch
  } = useQuery(
    [`/api/Submodule/GetAll?PageNumber=1&PageSize=${ALL_SUBMODULES_PAGE_SIZE}`],
    { enabled: hasViewPermission }
  );

  const { data: { data: modules = [] } = {}, isLoading: modulesLoading } =
    useQuery([`/api/Module/DropdownForModules`]);

  const submoduleRows = useMemo(
    () => (Array.isArray(allSubmodules?.data) ? allSubmodules.data : []),
    [allSubmodules]
  );

  const moduleTree = useMemo(
    () => buildModuleTree(modules ?? [], submoduleRows),
    [modules, submoduleRows]
  );

  // Should never happen at this page size - but if it does, say so rather
  // than silently showing a partial list.
  const hiddenCount = (allSubmodules?.totalRecords ?? 0) - submoduleRows.length;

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

  // From a module row's +, with that module preselected.
  const handleAdd = (module) => {
    setSubmoduleId('');
    reset({ ...EMPTY_FORM, moduleId: module?.id ?? '' });
    setIsFormOpen(true);
  };

  const handleEdit = (row) => {
    setSubmoduleId(row?.id);
    setIsFormOpen(true);
  };

  const handleDelete = (row) => {
    if (!row?.id) return;
    deleteConfirmation({
      text: `Delete the submodule "${row?.name}"? You won't be able to revert this!`
    }).then(({ isConfirmed }) => {
      if (!isConfirmed) return;
      if (row.id === submoduleId) closeForm();
      submoduleDeleteMutate(row.id);
    });
  };

  const handleFormReset = () =>
    reset(isUpdating ? toFormValues(singleSubmodule) : EMPTY_FORM);

  const actionIcons = [
    {
      icon: <MdAdd color="white" size={16} />,
      handler: handleAdd,
      bgColor: 'btn-success',
      tooltip: 'Add submodule',
      isShow: ({ original }) =>
        hasAddPermission && original?.isModule && !original?.isUnlisted
    },
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      isShow: ({ original }) => hasUpdatePermission && !original?.isModule,
      disableHandler: (row) => row?.id === submoduleId
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      isShow: ({ original }) => hasDeletePermission && !original?.isModule,
      disableHandler: () => submoduleDeleteLoading
    }
  ];

  return (
    <Fragment>
      <AccPageTitle activeMenu="Submodule" motherMenu="Configuration" />

      <div className="card">
        <CommonCardHeader
          title={
            isFormOpen
              ? `${isUpdating ? 'Update' : 'Create'} Submodule`
              : 'Submodules by Module'
          }
          addbtn={isFormOpen}
          // 2026-10-13 (user decision): header "New" removed - with the list
          // grouped by module, submodules are added from their module row's +.
          // handleAdd={() => handleAdd(null)}
          handleClose={closeForm}
          // disabledAdd={!hasAddPermission}
          disabledAdd
          disabledFilter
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

        <div className="card-body">
          {hasViewPermission ? (
            <>
              {hiddenCount > 0 && (
                <div className="alert alert-warning py-2" role="alert">
                  Showing {submoduleRows.length} of{' '}
                  {allSubmodules?.totalRecords} submodules.
                </div>
              )}
              <div className={treeStyles.treeTable}>
                <DataTable
                  columns={columns}
                  data={moduleTree}
                  isTree
                  childKey="children"
                  renderFirstColumHeaderName
                  isExpanded
                  isLoading={allSubmodulesLoading || modulesLoading}
                  canPaginate={false}
                  showColFilter={false}
                  actionIcons={actionIcons}
                  rowClassName={(original) =>
                    original?.isModule ? 'fw-bold' : ''
                  }
                  highlightValue={submoduleId || null}
                  highlightKey="id"
                  testId="submodule-tree"
                />
              </div>
            </>
          ) : (
            <UnauthorizedError />
          )}
        </div>
      </div>
    </Fragment>
  );
};

export default Submodule;
