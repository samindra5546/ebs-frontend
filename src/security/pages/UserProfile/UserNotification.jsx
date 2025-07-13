import { useMutation } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import adminPanelAPI from '../../../adminPanel/helpers/adminPanelAPI';
import FilterFormBuilder from '../../../common/components/FormComponents/FilterFormBuilder';
import ReactSelectInputController from '../../../common/components/FormComponents/ReactSelectInputController';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import { getNotificationActionPath } from '../../../constants/notificationVariables';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../../flight/components/Common/TableComponents/TableSearchBar';
import CustomLoading from '../../../flight/components/SharedLayouts/CustomLoading';
import { notifyError } from '../../../flight/components/SharedLayouts/Toaster';
import noContentAvailableSVG from '../../../images/background/empty.svg';
import { prettyDateTime } from '../../../utilities/dateFormatter';

const UserNotification = () => {
  const [queryFilters, setQueryFilters] = useState('');
  const { page, size, searchParam } = useUrlPagination();
  const [show, setShow] = useState(false);

  const navigate = useNavigate();

  const {
    mutate,
    isLoading: isNotificationsLoading,
    data: { data: { data: notificationsData = {} } = {} } = {}
  } = useMutation(
    () =>
      adminPanelAPI.get(
        `/api/PushNotification/GetAllByUser?${searchParam}&PageNumber=${page}&PageSize=${size}&${queryFilters}&notificationFilterTypes=1`
      ),
    {
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  const {
    mutate: fetchPushNotificationTypes,
    data: { data: pushNotificationTypes = [] } = {},
    isLoading: pushNotificationTypesLoading
  } = useMutation(() => adminPanelAPI.get('/api/CommonDropdown/DropdownForPushNotificationTypes'));

  const {
    mutate: fetchServiceTypes,
    data: { data: serviceTypes = [] } = {},
    isLoading: serviceTypesLoading
  } = useMutation(() => adminPanelAPI.get('/api/CommonDropdown/DropdownForB2CServiceCode'));

  const {mutate: fetchAdminUsers, data: { data: adminUsers = [] } = {}, isLoading: adminUsersLoading } =
    useMutation(() => adminPanelAPI.get('/api/CommonDropdown/GetDropdownForAllUsers'));

  const searchFields = [
    {
      name: 'ServiceId',
      label: 'Service Type',
      controller: ReactSelectInputController,
      inputProps: {
        options: serviceTypes?.data,
        isClearable: true,
        isLoading: serviceTypesLoading
      }
    },
    {
      name: 'PushNotificationType',
      controller: ReactSelectInputController,
      inputProps: {
        options: pushNotificationTypes?.data,
        isClearable: true,
        isLoading: pushNotificationTypesLoading
      }
    },
    {
      name: 'NotificationUserId',
      label: 'Notification User',
      controller: ReactSelectInputController,
      inputProps: {
        options: adminUsers?.data,
        isClearable: true,
        isLoading: adminUsersLoading
      }
    },
    {
      name: 'PushNotificationFilterTypes',
      controller: ReactSelectInputController,
      inputProps: {
        options: [
          {
            id: 2,
            name: 'Read'
          },
          {
            id: 3,
            name: 'Unread'
          }
        ],
        isClearable: true
      }
    }
  ];

  const toggleFilterMenu = () => {
    setShow((prev) => {
      if (!prev) {
        return true;
      }

      setQueryFilters('');
      return false;
    });
  };

  useEffect(() => mutate(), [page, size, queryFilters]);
  useEffect(() => {
    fetchPushNotificationTypes();
    fetchServiceTypes();
    fetchAdminUsers();
  }, []);

  return (
    <div className="card">
      <div className="card-body mb-0 pb-0 mx-2">
        {/* notification items */}
        <div className="d-flex justify-content-between gap-2">
          <h4 className="card-title">User Push Notifications List</h4>
          <div className="d-flex gap-2 align-items-center">
            <TableSearchBar placeholderText="Enter Request ID" />
            <button
              className={`action-btn-rounded ${
                show ? 'bg-danger' : 'bg-primary'
              }`}
              onClick={toggleFilterMenu}>
              <i
                className={`fa ${
                  show ? 'fa-times' : 'fa-filter'
                } text-white fs-5 d-block`}
              />
            </button>
          </div>
        </div>

        <FilterFormBuilder
          show={show}
          searchFields={searchFields}
          setQueryFilters={setQueryFilters}
        />

        {!isNotificationsLoading && notificationsData?.data?.length > 0 && (
          <div className="d-flex flex-column gap-1 mt-3">
            {notificationsData?.data?.map((notification, index) => (
              <div
                className="border p-2 rounded justify-content-between align-items-center row"
                key={notification?.id || index}>
                <div className="col-8 d-flex align-items-center gap-2">
                  <div>
                    <span
                      className="p-1 border d-inline-flex justify-content-center align-items-center  rounded-circle text-primary fw-bold"
                      style={{
                        minWidth: 50,
                        width: 'max-content',
                        height: 'max-content',
                        minHeight: 50
                      }}>
                      {(page - 1) * size + index + 1}
                    </span>
                  </div>

                  <div className="d-flex flex-column gap-1">
                    <p className="mb-0 text-primary">
                      {notification?.pushNotificationTypeName}
                    </p>
                    <h5 className="mb-0">{notification?.message}</h5>
                    <div className="d-flex gap-3">
                      <div>
                        <span className="text-dark d-flex align-items-center gap-1">
                          <i className="material-icons  time_icon fs-4">
                            schedule
                          </i>
                          {prettyDateTime(notification?.sendTime)}
                        </span>
                      </div>

                      {notification?.readTime && (
                        <div>
                          <span className="text-dark d-flex align-items-center gap-1">
                            <i className="material-icons book_icon fs-4">
                              menu_book
                            </i>
                            {prettyDateTime(notification?.readTime)}
                          </span>
                        </div>
                      )}

                      {!notification?.readTime && (
                        <div className="">
                          {/* <button
                            className="rounded-3 badge-outline-primary text-underline"
                            onClick={() => {}}>
                            <span className="p-1">
                            Marked as read &nbsp;
                            <i className="fas fa-check"></i>
                            </span>
                          </button> */}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="col-3 d-flex flex-column">
                  {
                    <h5 className="mb-0 text-primary">
                      {notification?.serviceName || ''}
                    </h5>
                  }
                  <h5 className="mb-0">{notification?.bookingCode || ''}</h5>
                </div>

                <div className="col-1 d-flex gap-1 align-items-center">
                  <div>
                    {/* <button className='btn btn-outline-primary btn-xxs shadow rounded' type='button' title='Marked as read'>
                      <i className="fas fa-check scale-2"></i>
                    </button> */}
                  </div>

                  <div className="flex flex-column justify-content-center align-items-center text-accent">
                    <ShowNotificationActionBtn
                      notificationData={notification}
                      navigate={navigate}
                    />
                  </div>
                </div>
              </div>
            ))}

            <TablePagination
              totalPages={notificationsData?.totalPages || 0}
              totalRecords={notificationsData?.totalRecords || 0}
            />
          </div>
        )}

        {!isNotificationsLoading &&
          notificationsData?.data?.length === 0 && <div style={{ height: '250px' }}>
            <img
              className="img-fluid w-100 h-100"
              src={noContentAvailableSVG}
              height={100}
              width={100}
            />
          </div>}

        {isNotificationsLoading && <CustomLoading fullscreen={false} />}
      </div>
    </div>
  );
};

export default UserNotification;

const ShowNotificationActionBtn = ({ notificationData, navigate }) => {
  const redirectPath = getNotificationActionPath(notificationData);

  if (redirectPath) {
    return (
      <div className="d-flex justify-content-center">
        <button
          type="button"
          className="btn btn-primary d-flex shadow rounded p-2 align-items-center gap-2"
          title="Notification Action"
          onClick={() => navigate(redirectPath)}>
          <i className="fas fa-link"></i>
        </button>
      </div>
    );
  }
};
