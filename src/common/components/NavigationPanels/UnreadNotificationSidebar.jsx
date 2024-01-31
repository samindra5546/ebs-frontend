import { useMutation } from '@tanstack/react-query';
import React from 'react';
import { Dropdown } from 'react-bootstrap';
import {
  FaEnvelopeOpenText,
  FaExclamationTriangle,
  FaPlane,
  FaTicketAlt
} from 'react-icons/fa';

import PerfectScrollbar from 'react-perfect-scrollbar';
import { Link, useNavigate } from 'react-router-dom';
import flightAPI from '../../../flight/helpers/flightAPI';
import { prettyDateTime } from '../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../utilities/helperUtils';

const FAILED_AUTO_TICKET = 100;
const TICKET_MODERATION = 101;
const GROUPFARE_INQUIRY_REGISTRATION = 500;
const GREETINGS_INQUIRY_REGISTRATION = 600;

const STATUS_ICONS = {
  [GROUPFARE_INQUIRY_REGISTRATION]: FaPlane,
  [GREETINGS_INQUIRY_REGISTRATION]: FaEnvelopeOpenText,
  [TICKET_MODERATION]: FaTicketAlt,
  [FAILED_AUTO_TICKET]: FaExclamationTriangle
};

const STATUS_COLOR_CLASS = {
  [GROUPFARE_INQUIRY_REGISTRATION]: 'success',
  [GREETINGS_INQUIRY_REGISTRATION]: 'success',
  [TICKET_MODERATION]: 'success',
  [FAILED_AUTO_TICKET]: 'danger'
};

const UnreadNotificationSidebar = ({
  notifications = [],
  refetchNotification = () => {},
  handleSidebarClose = () => {}
}) => {
  const navigate = useNavigate();

  const { mutateAsync: readNotificationMutation } = useMutation(
    (payload) => flightAPI.put('/api/PushNotification/Update', payload),
    {
      onSuccess: () => {
        refetchNotification();
      }
    }
  );

  const handleNavigation = (path) => {
    if (!path) return;

    navigate(path);
    handleSidebarClose();
  };

  const handleNotificationOnClick = (data) => {
    if (!data) return;

    switch (data?.pushNotificationType) {
      case FAILED_AUTO_TICKET:
        handleNavigation(
          `/failed-auto-tickets/invoice-registry/${data?.bookingId}`
        );
        break;

      case TICKET_MODERATION:
        handleNavigation(
          `/ticket-moderation/invoice-registry/${data?.bookingId}`
        );
        break;

      case GROUPFARE_INQUIRY_REGISTRATION:
        handleNavigation(
          `/group-fare-inquiry-request-response/${data?.bookingId}`
        );
        break;

      case GREETINGS_INQUIRY_REGISTRATION:
        handleNavigation(
          `/greetings-inquiry-request-response/${data?.bookingId}`
        );
        break;

      default:
        break;
    }

    if (!data?.readBy && !data?.readTime) {
      readNotificationMutation({ id: data?.id });
    }
  };

  return (
    <div className="notification_container">
      <Dropdown.Menu className="mt-2 dropdown-menu dropdown-menu-end">
        <PerfectScrollbar className="widget-media dz-scroll p-3">
          {notifications?.length ? (
            <ul className="timeline">
              {notifications?.map((notification, index) => {
                const notificationIconBgColor =
                  STATUS_COLOR_CLASS[notification?.pushNotificationType];
                const NotificationIcon =
                  STATUS_ICONS[notification?.pushNotificationType];

                return (
                  <li
                    key={index}
                    className="notification-item"
                    onClick={() => handleNotificationOnClick(notification)}>
                    <div className="timeline-panel">
                      <div
                        className={`media me-2 text-${notificationIconBgColor}`}>
                        {<NotificationIcon className="fs-2 text-accent" />}
                      </div>
                      <div className="media-body">
                        <p className="notification_type_name">
                          {convertToTitleCase(
                            notification?.pushNotificationTypeName
                          )}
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
                );
              })}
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
