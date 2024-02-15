import { useMutation } from '@tanstack/react-query';
import React, { useState } from 'react';
import { Dropdown } from 'react-bootstrap';
import { FaEnvelopeOpenText } from 'react-icons/fa';
import PerfectScrollbar from 'react-perfect-scrollbar';
import { Link, useNavigate } from 'react-router-dom';
import { MoonLoader } from 'react-spinners';
import {
  FAILED_AUTO_TICKET,
  GREETINGS_INQUIRY_REGISTRATION,
  GROUPFARE_INQUIRY_REGISTRATION,
  STATUS_COLOR_CLASS,
  STATUS_ICONS,
  TICKET_MODERATION
} from '../../../constants/notificationVariables';
import flightAPI from '../../../flight/helpers/flightAPI';
import { prettyDateTime } from '../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../utilities/helperUtils';

const UnreadNotificationSidebar = ({
  notifications = [],
  refetchNotification = () => {},
  handleSidebarClose = () => {}
}) => {
  const [selectedNotification, setSelectedNotification] = useState(null);
  const navigate = useNavigate();

  const {
    mutate: readNotificationMutation,
    isLoading: readNotificationMutationLoading
  } = useMutation(
    (payload) => flightAPI.put('/api/PushNotification/Update', payload),
    {
      onSuccess: () => {
        refetchNotification();
        setSelectedNotification(null);
      }
    }
  );

  const handleNavigation = (path) => {
    if (!path) return;

    navigate(path);
    handleSidebarClose();
  };

  const handleNotificationRead = (id) => {
    if (!id) return;

    setSelectedNotification(id);
    readNotificationMutation({ id });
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
      handleNotificationRead(data?.id);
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
                  STATUS_ICONS[notification?.pushNotificationType] ||
                  FaEnvelopeOpenText;

                return (
                  <li key={index} className="notification-item">
                    <div
                      className="timeline-panel"
                      onClick={() => handleNotificationOnClick(notification)}>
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
                      <div className="media-action">
                        {selectedNotification === notification?.id &&
                        readNotificationMutationLoading ? (
                          <MoonLoader className="action-loader" size={18} />
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleNotificationRead(notification?.id);
                            }}
                            className="btn btn-primary shadow btn-xs sharp"
                            title="Mark as Read">
                            <i className="fas fa-envelope-open"></i>
                          </button>
                        )}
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

        <Dropdown.Item
          as={Link}
          className="see-all-link"
          to="/push-notification">
          See all notifications <i className="ti-arrow-right" />
        </Dropdown.Item>
      </Dropdown.Menu>
    </div>
  );
};

export default UnreadNotificationSidebar;
