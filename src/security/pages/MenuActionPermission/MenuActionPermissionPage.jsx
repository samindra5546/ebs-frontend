// --- third-party packages ---
import React from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import * as yup from 'yup';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import Loading from '@accounting/components/common/Loading';
import errorMessageHandler from '@accounting/hooks/errorMessageHandler';
import { FORM_TEXTS } from '@accounting/utils/formText';

// --- local ---
import AdminFormActions from '../../components/common/AdminFormActions';
import ModuleSubmoduleFields from '../../components/common/ModuleSubmoduleFields';
import MenuActionListForm from '../../components/MenuActionPermission/MenuActionListForm';
import useSecurityCreate from '../../hooks/useSecurityCreate';

// Filter-only form: nothing is validated, so there is never an error to show.
const NO_ERRORS = {};

const menuActionPermissionSchema = yup.object().shape({
  permissionList: yup.array().of(
    yup.object().shape({
      menuId: yup.string().uuid().notRequired(),
      roleId: yup.string().uuid().notRequired(),
      subModuleId: yup.string().uuid().notRequired(),
      menuName: yup.string().notRequired(),
      menuActionPermissions: yup.array().of(
        yup.object().shape({
          rolewiseMenuActionPermissionId: yup.string().uuid().notRequired(),
          hasPermission: yup.boolean().required(),
          createdBy: yup.string().uuid().notRequired(),
          createdDate: yup.date().notRequired(),
          id: yup.string().uuid().notRequired(),
          menuId: yup.string().uuid().notRequired(),
          name: yup.string().notRequired(),
          apiRoute: yup.string().notRequired()
        })
      )
    })
  )
});

const MenuActionPermissionPage = () => {
  const { control: filterControl, setValue: setFilterValue } = useForm({
    defaultValues: { roleId: '', moduleId: '', subModuleId: '' }
  });
  const roleId = useWatch({ control: filterControl, name: 'roleId' });
  const submoduleId = useWatch({ control: filterControl, name: 'subModuleId' });

  const { data: { data: roles = [] } = {}, isLoading: roleLoading } = useQuery([
    `/api/Role/DropdownForRoles`
  ]);

  const {
    data: { data: menuList = [] } = {},
    refetch: menuListRefetch,
    // isLoading, not isFetching: the refetch after a save must not unmount
    // the grid. Only read while the query is enabled (v4 reports a disabled
    // query as loading).
    isLoading: menuListLoading
  } = useQuery(
    [
      `api/RoleWiseMenu/GetAllMenuActionPermissionForUpdate?RoleId=${roleId}&SubModuleId=${submoduleId}`
    ],
    {
      enabled: !!roleId && !!submoduleId,
      onError: errorMessageHandler
    }
  );

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { isDirty }
  } = useForm({
    resolver: yupResolver(menuActionPermissionSchema),
    defaultValues: { permissionList: menuList },
    values: { permissionList: menuList }
  });

  const {
    mutate: mutateMenuPermission,
    isLoading: mutateMenuPermissionLoading
  } = useSecurityCreate({
    endpoint: '/api/RoleWiseMenu/UpdateMenuActionPermission',
    onSuccess: () => {
      menuListRefetch();
    }
  });

  const handleReset = () => reset({ permissionList: menuList });

  const handleFormSubmit = (data) => {
    mutateMenuPermission(data?.permissionList);
  };

  const renderPermissions = () => {
    if (!roleId || !submoduleId) {
      return (
        <p className="text-muted mb-0">
          Choose a role, module and submodule to see its menu permissions.
        </p>
      );
    }

    if (menuListLoading) return <Loading />;

    if (!menuList?.length) {
      return (
        <div className="alert alert-warning mb-0" role="alert">
          <p className="m-0 fs-5">No menu actions available.</p>
        </div>
      );
    }

    return (
      <form onSubmit={handleSubmit(handleFormSubmit)}>
        <MenuActionListForm control={control} setValue={setValue} />
        <div className="mt-3">
          <AdminFormActions
            isSaving={mutateMenuPermissionLoading}
            submitDisabled={!isDirty}
            resetDisabled={!isDirty}
            submitText={FORM_TEXTS.SAVE}
            resetText={FORM_TEXTS.RESET}
            onReset={handleReset}
            testIdPrefix="menu-action-permission"
          />
        </div>
      </form>
    );
  };

  return (
    <div>
      <AccPageTitle
        activeMenu="Menu Action Permission"
        motherMenu="Role Management"
      />

      <div className="card">
        <CommonCardHeader title="Menu Search" disabledAdd disabledFilter />
        <div className="card-body">
          <div className="row">
            <div className="col-12 col-md-6 col-xl-4">
              <CommonInputFields
                name="roleId"
                label="Role"
                type="searchableDropdown"
                placeholder="Select role"
                required
                floatingLabel
                options={roles ?? []}
                isLoading={roleLoading}
                optionMaxWidth="400px"
                control={filterControl}
                errors={NO_ERRORS}
              />
            </div>
            <ModuleSubmoduleFields
              control={filterControl}
              setValue={setFilterValue}
              disabled={!roleId}
            />
          </div>
        </div>
      </div>

      <div className="card">
        <CommonCardHeader
          title="Menu Action Permission"
          disabledAdd
          disabledFilter
        />
        <div className="card-body">{renderPermissions()}</div>
      </div>
    </div>
  );
};

export default MenuActionPermissionPage;
