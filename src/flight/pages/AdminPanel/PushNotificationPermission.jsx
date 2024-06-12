import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import SimpleFormActions from '../../../common/components/FormComponents/SimpleFormActions';
import PushNotificationPermissionListForm from '../../components/AdminPanel/PushNotificationPermissin/PushNotificationPermissionListForm';
import CustomLoading from '../../components/SharedLayouts/CustomLoading';
import PageTitle from '../../components/SharedLayouts/PageTitle';

export default function PushNotificationPermission() {
  const [roleId, setRoleId] = useState('');
  const [pushNotificationTypeId, setPushNotificationTypeId] = useState('');

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { isDirty }
  } = useForm({
    // defaultValues: {
    //   permissionList: pushNotificationPermissionList
    // }
  });
  const { data: { data: pushNotificatoinTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForPushNotificationTypes'
  ]);

  const { data: { data: roles = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForRoles'
  ]);

  const {
    data: { data: pushNotificationPermissionList = [] } = {},
    isLoading: pushNotificationPermissinListLoading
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

  console.log('dd: ', pushNotificationPermissionList);

  const notificationPermissionSchema = yup.object({
    // notificationPermissionList: yup.array().of({})
  });

  function handleOnSubmit(data) {
    console.log(data);
  }

  function handleReset() {
    reset();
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
                <label className="col-form-label" htmlFor="val-roleId">
                  Push Notification Type
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="">
                  <select
                    className="form-select"
                    id="val-roleId"
                    name="val-roleId"
                    onChange={(e) => {
                      setPushNotificationTypeId(e.target.value);
                    }}
                    value={pushNotificationTypeId}>
                    <option value={''} hidden>
                      Please select push notification type
                    </option>
                    {pushNotificatoinTypes?.map(({ name, id }) => (
                      <option value={id} key={id}>
                        {name} - {id}
                      </option>
                    ))}
                  </select>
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
                  <select
                    className="form-select"
                    id="val-roleId"
                    name="val-roleId"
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
              {/* push notification form list */}
              <PushNotificationPermissionListForm control={control} />

              <div className="mt-3 text-center">
                <SimpleFormActions
                  isSingleColumn
                  // isLoading={mutateMenuPermissionLoading}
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
