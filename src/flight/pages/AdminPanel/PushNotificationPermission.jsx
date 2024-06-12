import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import Select from 'react-select';
import * as yup from 'yup';
import SimpleFormActions from '../../../common/components/FormComponents/SimpleFormActions';
import PushNotificationPermissionListForm from '../../components/AdminPanel/PushNotificationPermissin/PushNotificationPermissionListForm';
import CustomLoading from '../../components/SharedLayouts/CustomLoading';
import PageTitle from '../../components/SharedLayouts/PageTitle';
import useValidatedForm from './../../../common/hooks/useValidatedForm';
import { convertToTitleCase } from './../../../visa/visa-utils/helperUtils';
import useFlightCreate from './../../hooks/useFlightCreate';

export default function PushNotificationPermission() {
  const [roleId, setRoleId] = useState('');
  const [pushNotificationTypeId, setPushNotificationTypeId] = useState('');

  const notificationPermissionSchema = yup.object({
    permissionList: yup.array().of(
      yup.object().shape({
        isActive: yup.boolean().required()
      })
    )
  });

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { isDirty }
  } = useValidatedForm(notificationPermissionSchema);

  const {
    data: { data: pushNotificatoinTypes = [] } = {},
    isLoading: pushNotificatoinTypesLoading
  } = useQuery(['/api/CommonDropdown/DropdownForPushNotificationTypes']);

  const { data: { data: roles = [] } = {}, isLoading: rolesLoading } = useQuery(
    ['/api/CommonDropdown/DropdownForRoles']
  );

  const {
    data: { data: pushNotificationPermissionList = [] } = {},
    isLoading: pushNotificationPermissinListLoading,
    refetch: pushNotificationPermissinListRefetch
  } = useQuery(
    [
      `/api/PushNotificationPermission/GetUserwisePushNotificationPermission?PushNotificationTypeId=${pushNotificationTypeId}&RoleId=${roleId}`
    ],
    {
      enabled: !!roleId && !!pushNotificationTypeId,
      onSuccess: ({ data }) => {
        console.log('data: ', data);
        setValue('permissionList', data);
      }
    }
  );

  const {
    mutate: mutatePushNotificationPermission,
    isLoading: mutatePushNotificationPermissionLoading
  } = useFlightCreate({
    endpoint:
      '/api/PushNotificationPermission/SaveUserwisePushNotificationPermission',
    onSuccess: () => {
      pushNotificationPermissinListRefetch();
    }
  });

  console.log('dd: ', pushNotificationPermissionList);

  function handleOnSubmit(data) {
    console.log(data?.permissionList?.permissionList);
    mutatePushNotificationPermission(data?.permissionList);
  }

  function handleReset() {
    reset({ permissionList: pushNotificationPermissionList });
  }

  return (
    <div>
      <PageTitle
        activeMenu={'Menu Action Permission'}
        motherMenu={'Role Management'}
      />

      {/* select options */}
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Push Notification Permission</h4>
        </div>
        <div className="card-body">
          <div className="row">
            <div className="col-xl-3">
              <div className="form-group mb-3 row">
                <label
                  className="col-form-label"
                  htmlFor="push-notification-type-input">
                  Push Notification Type
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="">
                  <Select
                    inputId={'push-notification-type-input'}
                    isLoading={pushNotificatoinTypesLoading}
                    options={pushNotificatoinTypes}
                    getOptionLabel={({ name, id } = {}) =>
                      `${convertToTitleCase(name)} - ${id}`
                    }
                    getOptionValue={(option) => option?.id}
                    classNamePrefix="select"
                    placeholder={'--- Select ---'}
                    onChange={(option) => setPushNotificationTypeId(option?.id)}
                  />
                </div>
              </div>
            </div>

            <div className="col-xl-3">
              <div className="form-group mb-3 row">
                <label className="col-form-label" htmlFor="val-roleId">
                  Role
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="">
                  <Select
                    inputId={'val-roleId'}
                    isLoading={rolesLoading}
                    options={roles}
                    getOptionLabel={(option) =>
                      convertToTitleCase(option?.name)
                    }
                    getOptionValue={(option) => option?.id}
                    classNamePrefix="select"
                    placeholder={'--- Select ---'}
                    onChange={(option) => setRoleId(option?.id)}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* table data */}
      <div className="card">
        <div className="card-header d-block">
          <h4 className="card-title">Push Notification Permission List</h4>
        </div>

        <div
          className={`${pushNotificationPermissionList?.length ? 'py-2' : 'py-4'} card-body`}>
          {!!pushNotificationTypeId &&
          !!roleId &&
          pushNotificationPermissinListLoading ? (
            <CustomLoading />
          ) : pushNotificationPermissionList &&
            pushNotificationPermissionList?.length ? (
            <form onSubmit={handleSubmit(handleOnSubmit)}>
              <PushNotificationPermissionListForm control={control} />

              <div className="mt-3 text-center">
                <SimpleFormActions
                  isSingleColumn
                  isLoading={mutatePushNotificationPermissionLoading}
                  disableActions={!isDirty}
                  onFormReset={handleReset}
                />
              </div>
            </form>
          ) : (
            <div className="alert alert-warning mb-0" role="alert">
              <p className="m-0 fs-5">
                No Push Notification Permission Available.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
