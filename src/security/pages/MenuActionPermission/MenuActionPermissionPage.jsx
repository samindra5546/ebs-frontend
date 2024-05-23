import React, { useState } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import SimpleFormActions from '../../../common/components/FormComponents/SimpleFormActions';
import * as yup from 'yup';
import useValidatedForm from '../../../common/hooks/useValidatedForm';
import MenuActionListForm from '../../components/MenuActionPermission/MenuActionListForm';
import useSecurityCreate from './../../hooks/useSecurityCreate';

const MenuActionPermissionPage = () => {
  const [moduleId, setModuleId] = useState('');
  const [roleId, setRoleId] = useState('');
  const [submoduleId, setSubmoduleId] = useState('');

  const { data: { data: roles = [] } = {} } = useQuery(
    [`/api/Role/DropdownForRoles`],

    {
      cacheTime: 0,
      onError: (error) => {
        console.log(error);
        toast.error('Unexpected Error');
      }
    }
  );

  //getting modules
  const { data: { data: modules = [] } = {} } = useQuery(
    [`/api/Module/DropdownForModules`],

    {
      cacheTime: 0,
      onError: (error) => {
        console.log(error);
        toast.error('Unexpected Error');
      }
    }
  );

  //getting Services
  const { data: { data: services = [] } = {} } = useQuery(
    [`/api/Submodule/DropdownForSubmodulesByModuleId/${moduleId}`, moduleId],

    {
      cacheTime: 0,
      enabled: !!moduleId,
      onError: (error) => {
        console.log(error);
        toast.error('Unexpected Error');
      }
    }
  );

  const menuActionPermissionSchema = yup.object({
    permissionList: yup.array().of(
      yup.object().shape({
        menuId: yup.number().required(),
        roleId: yup.number().required(),
        subModuleId: yup.number().required(),
        menuName: yup.string().required(),
        menuActionPermissions: yup.array().of(
          yup.object().shape({
            rolewiseMenuActionPermissionId: yup.number().required(),
            hasPermission: yup.boolean().required(),
            createdBy: yup.number().required(),
            createdDate: yup.date().nullable(),
            id: yup.number().required(),
            menuId: yup.number().required(),
            name: yup.string().required(),
            apiPath: yup.string().required()
          })
        )
      })
    )
  });

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { isDirty }
  } = useValidatedForm(menuActionPermissionSchema);

  //getting menu list
  const { data: { data: menuList = [] } = {}, refetch: menuListRefetch } =
    useQuery(
      [
        `api/RolewiseMenuActionPermission/GetAllRolewiseMenuActionPermission?RoleId=${roleId}&SubModuleId=${submoduleId}`
      ],

      {
        cacheTime: 0,
        enabled: !!roleId && !!submoduleId,
        onSuccess: ({ data }) => {
          setValue('permissionList', data);
        },
        onError: (error) => {
          console.log(error);
          toast.error('Unexpected Error');
        }
      }
    );

  const {
    mutate: mutateMenuPermission,
    isLoading: mutateMenuPermissionLoading
  } = useSecurityCreate({
    endpoint: '/api/RolewiseMenuActionPermission/Add',
    onSuccess: () => {
      menuListRefetch();
    }
  });

  const handleReset = () => reset();
  const handleFormSubmit = (data) => {
    mutateMenuPermission(data?.permissionList);
  };

  return (
    <div>
      <PageTitle
        activeMenu={'Menu Action Permission'}
        motherMenu={'Role Management'}
      />
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Menu Search</h4>
        </div>
        <div className="card-body">
          <div className="row">
            <div className="col-xl-6">
              <div className="form-group mb-3 row">
                <label
                  className="col-lg-4 col-form-label"
                  htmlFor="val-moduleId">
                  Module Name
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="col-lg-6">
                  <select
                    className="form-select"
                    id="val-moduleId"
                    name="val-moduleId"
                    // {...register("moduleId")}
                    onChange={(e) => {
                      setModuleId(e.target.value);
                      setSubmoduleId('');
                    }}
                    value={moduleId}>
                    <option value={''} hidden>
                      Please select module
                    </option>
                    {modules?.map(({ name, id }) => (
                      <option value={id} key={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group mb-3 row">
                <label
                  className="col-lg-4 col-form-label"
                  htmlFor="val-serviceId">
                  Submodule Name
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="col-lg-6">
                  <select
                    value={submoduleId}
                    className=" form-select"
                    id="val-serviceId"
                    name="val-serviceId"
                    // {...register("serviceId")}
                    onChange={(e) => setSubmoduleId(e.target.value)}>
                    <option value={''} hidden>
                      Please select service
                    </option>
                    {services?.map(({ name, id }) => (
                      <option value={id} key={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="col-xl-6">
              <div className="form-group mb-3 row">
                <label className="col-lg-4 col-form-label" htmlFor="val-roleId">
                  Role Name
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="col-lg-6">
                  <select
                    className="form-select"
                    id="val-roleId"
                    name="val-roleId"
                    // {...register("roleId")}
                    onChange={(e) => {
                      setRoleId(e.target.value);
                    }}
                    value={roleId}>
                    <option value={''} hidden>
                      Please select role
                    </option>
                    {roles?.map(({ name, id }) => (
                      <option value={id} key={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {!!menuList?.length && (
        <form onSubmit={handleSubmit(handleFormSubmit)}>
          <MenuActionListForm control={control} watch={watch} />
          <hr />
          <div className="mt-3 text-center">
            <SimpleFormActions
              isLoading={mutateMenuPermissionLoading}
              disableActions={!isDirty}
              onFormReset={handleReset}
            />
          </div>
        </form>
      )}
    </div>
  );
};

export default MenuActionPermissionPage;
