import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import * as yup from 'yup';
import SimpleFormActions from '../../../common/components/FormComponents/SimpleFormActions';
import CustomLoading from '../../components/SharedLayouts/CustomLoading';
import PageTitle from '../../components/SharedLayouts/PageTitle';
import useValidatedForm from './../../../common/hooks/useValidatedForm';

const dummyPushNotificationLoading = false;
const dummyPushNotificationType = [
  {
    id: 1,
    name: 'Event Reminder'
  },
  {
    id: 2,
    name: 'Promotional Offer'
  },
  {
    id: 3,
    name: 'New And Updates'
  },
  {
    id: 4,
    name: 'Stock Update'
  }
];

const dummyPushNotificationList = [
  {
    id: 1,
    adminUserId: 100,
    pnpId: 101,
    name: 'Nabil',
    email: 'nabil@gmail.com',
    hasPermisson: false
  },
  {
    id: 2,
    adminUserId: 101,
    pnpId: 102,
    name: 'Kabil',
    email: 'kabil@gmail.com',
    hasPermisson: false
  },
  {
    id: 3,
    adminUserId: 102,
    pnpId: 103,
    name: 'Habil',
    email: 'habil@gmail.com',
    hasPermisson: true
  }
];

export default function PushNotificationPermission() {
  const [roleId, setRoleId] = useState('');
  const [pushNotificationTypeId, setPushNotificationTypeId] = useState('');

  // const { data: { data: pushNotificatoinTypes = [] } = {} } = useQuery([
  //   `/api/`
  // ]);

  const { data: { data: roles = [] } = {} } = useQuery([
    `/api/Role/DropdownForRoles`
  ]);

  const notificationPermissionSchema = yup.object({
    // notificationPermissionList: yup.array().of({})
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty }
  } = useValidatedForm();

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
                    {dummyPushNotificationType?.map(({ name, id }) => (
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
          className={`${dummyPushNotificationType?.length ? 'py-2' : 'py-4'} card-body`}>
          {!!roleId && dummyPushNotificationLoading ? (
            <CustomLoading />
          ) : dummyPushNotificationType && dummyPushNotificationType?.length ? (
            <form onSubmit={handleSubmit(handleOnSubmit)}>
              {/* push notification form list */}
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
              <p className="m-0 fs-5">No push notification available.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
