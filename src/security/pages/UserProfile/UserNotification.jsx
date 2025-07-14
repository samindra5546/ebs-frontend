import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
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
import { convertToTitleCase } from '../../../utilities/helperUtils';

const UserNotification = () => {
  const [queryFilters, setQueryFilters] = useState('');
  const { page, size, searchParam } = useUrlPagination();
  const [show, setShow] = useState(false);

  const navigate = useNavigate();

  const defaultValues = {
    PushNotificationFilterTypes: 1
  };

  const {
    data: { data: notificationsData = {} } = {},
    isLoading: isNotificationsLoading,
    isError: isNotificationsError
  } = useQuery({
    queryKey: ['notifications', searchParam, page, size, queryFilters],
    queryFn: () =>
      adminPanelAPI
        .get(
          `/api/PushNotification/GetAllByUser?BookingCode=${searchParam}&PageNumber=${page}&PageSize=${size}&${queryFilters}`
        )
        .then((res) => res.data),
    onError: (error) => {
      notifyError(error?.message);
    }
  });

  const {
    data: { data: pushNotificationTypes = [] } = {},
    isLoading: pushNotificationTypesLoading
  } = useQuery({
    queryKey: ['push-notification-types'],
    queryFn: () =>
      adminPanelAPI
        .get('/api/CommonDropdown/DropdownForPushNotificationTypes')
        .then((res) => res.data)
  });

  const {
    data: { data: serviceTypes = [] } = {},
    isLoading: serviceTypesLoading
  } = useQuery({
    queryKey: ['service-types'],
    queryFn: () =>
      adminPanelAPI
        .get('/api/CommonDropdown/DropdownForB2CServiceCode')
        .then((res) => res.data)
  });

  const searchFields = [
    {
      name: 'ServiceId',
      label: 'Service Type',
      controller: ReactSelectInputController,
      inputProps: {
        options: serviceTypes,
        isClearable: true,
        isLoading: serviceTypesLoading
      }
    },
    {
      name: 'PushNotificationType',
      controller: ReactSelectInputController,
      inputProps: {
        options: pushNotificationTypes,
        isClearable: true,
        isLoading: pushNotificationTypesLoading
      }
    },
    {
      name: 'PushNotificationFilterTypes',
      controller: ReactSelectInputController,
      inputProps: {
        options: [
          {
            id: 1,
            name: 'All'
          },
          {
            id: 2,
            name: 'Read'
          },
          {
            id: 3,
            name: 'Unread'
          }
        ]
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
          defaultValues={defaultValues}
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

                  <div className="d-flex w-100 flex-column">
                    <div className="d-flex  justify-content-between flex-wrap gap-3">
                      <p className="mb-0 text-primary">
                        {notification?.pushNotificationTypeName}
                      </p>

                      <div className="d-flex gap-3">
                        <div title="arrived time">
                          <span className="text-dark d-flex align-items-center gap-1">
                            <i className="material-icons  time_icon fs-4">
                              schedule
                            </i>
                            {prettyDateTime(notification?.sendTime)}
                          </span>
                        </div>

                        {notification?.readTime && (
                          <div title="read time">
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
                    <h5 className="mb-0">{notification?.message}</h5>
                  </div>
                </div>

                <div className="col-3 d-flex flex-column">
                  {
                    <h5 className="mb-0 text-primary">
                      {convertToTitleCase(notification?.serviceName || '')}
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
          (notificationsData?.data?.length === 0 || isNotificationsError) && (
            <div style={{ height: '250px' }}>
              <img
                className="img-fluid w-100 h-100"
                src={noContentAvailableSVG}
                height={100}
                width={100}
              />
            </div>
          )}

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
