import { useMutation } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import adminPanelAPI from '../../../adminPanel/helpers/adminPanelAPI';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import { notifyError } from '../../../flight/components/SharedLayouts/Toaster';
import { prettyDateTime } from '../../../utilities/dateFormatter';

const UserNotification = () => {
  const [queryFilters, setQueryFilters] = useState('');
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const {
    mutate,
    isLoading: notificationsLoading,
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

  useEffect(() => mutate(), [page, size, queryFilters]);

  console.log('dd', notificationsData);

  return (
    <div className="card">
      <div className="card-body">
        {/* notification items */}
        <div className="rounded-lg border p-2">
          <span>{JSON.stringify(notificationsData?.data)}</span>
        </div>

        <div className="d-flex flex-column gap-1">
          {notificationsData?.data?.length > 0 &&
            notificationsData?.data?.map((notification, index) => (
              <div
                className="border p-2 rounded justify-content-between align-items-center row"
                key={notification?.id || index}>
                <div className="col-8 d-flex align-items-center gap-2">
                  <div>
                    <span
                      className="p-1 border d-inline-flex justify-content-center align-items-center  rounded-circle"
                      style={{ width: 40, height: 40 }}>
                      1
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
                        <div className=''>
                          <button
                            className="rounded-3 underline"
                            onClick={() => {}}>
                            <span className='p-1'>Mark as read</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="col-3 d-flex flex-column align-items-end">
                  <h5 className="mb-0">{notification?.serviceName}</h5>
                  <h5 className="mb-0">{notification?.bookingCode}</h5>
                </div>

                <div className="col-1">action</div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default UserNotification;

