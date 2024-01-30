import { useMutation } from '@tanstack/react-query';
import React, { useState } from 'react';
import { Dropdown } from 'react-bootstrap';
import { HiOutlineTicket } from 'react-icons/hi';
import { LuFileWarning } from 'react-icons/lu';
import { TbBrandBooking, TbTicketOff } from 'react-icons/tb';
import PerfectScrollbar from 'react-perfect-scrollbar';
import { Link } from 'react-router-dom';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import flightAPI from '../../../flight/helpers/flightAPI';
import mutationToaster from '../../../flight/helpers/mutationToaster';
import { prettyDateTime } from '../../../utilities/dateFormatter';

const statusIcons = {
  500: <TbBrandBooking className="bg-white fs-1 rounded-circle p-1" />,
  600: <LuFileWarning className="bg-white fs-1 rounded-circle p-1" />,
  101: <HiOutlineTicket className="bg-white fs-1 rounded-circle p-1" />,
  100: <TbTicketOff className="bg-white fs-1 rounded-circle p-1" />,
};

const statusColors = {
  500: 'success',
  600: 'danger',
  101: 'success',
  100: 'danger',
};

const UnreadNotificationSidebar = ({
  notifications = [],
  refetchNotification = false,
  // setPushNotificationType = () => {},
}) => {
  const [updateId, setUpdateId] = useState(null);

  const { mutate: readNotificationMutation, isLoading: readLoading } =
    useMutation(
      () =>
        mutationToaster(
          flightAPI.put('/api/PushNotification/Update', {
            id: updateId,
          }),
        ),
      {
        onSuccess: () => {
          setUpdateId(null);
          refetchNotification();
        },
      },
    );

  const handleNotificationClick = (id) => {
    if (id) {
      setUpdateId(id);
      readNotificationMutation();
    }
  };

  return (
    <div className="notification_container">
      <Dropdown.Menu
        align="right"
        className="mt-2 dropdown-menu dropdown-menu-end">
        <PerfectScrollbar className="widget-media dz-scroll p-3">
          {notifications?.length ? (
            <ul className="timeline">
              {notifications?.map((notification, index) => (
                <li
                  key={index}
                  className="notification-item"
                  onClick={() => handleNotificationClick(notification?.id)}>
                  <div className="timeline-panel">
                    <div
                      className={`media me-2 text-${
                        statusColors[notification?.pushNotificationType]
                      }`}>
                      {readLoading && updateId === notification?.id ? (
                        <Loader />
                      ) : (
                        statusIcons[notification?.pushNotificationType]
                      )}
                    </div>
                    <div className="media-body">
                      <p className="notification_type_name">
                        {notification?.pushNotificationTypeName}
                      </p>
                      <p className="notification_message">
                        {notification?.message}
                      </p>
                      <small className="d-block">
                        {prettyDateTime(notification?.sendTime)}
                      </small>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-primary fs-5 text-center mt-2">
              No unread notifications
            </div>
          )}
        </PerfectScrollbar>

        <Dropdown.Item className="see-all-link">
          <Link to="/push-notification">
            See all notifications <i className="ti-arrow-right" />
          </Link>
        </Dropdown.Item>
      </Dropdown.Menu>
    </div>
  );
};

export default UnreadNotificationSidebar;
