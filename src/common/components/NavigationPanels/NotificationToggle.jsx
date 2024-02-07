import { useQuery } from '@tanstack/react-query';
import React, { useLayoutEffect, useReducer, useState } from 'react';
import { Dropdown } from 'react-bootstrap';
import { FaBell } from 'react-icons/fa';
import { ERROR_NOTIFICATION_TYPES } from '../../../constants/notificationVariables';
import { useSignalRConnection } from '../../../context/SignalRProvider';
import {
  notifyError,
  notifySuccess
} from '../../../flight/components/SharedLayouts/Toaster';
import UnreadNotificationSidebar from './UnreadNotificationSidebar';

// REDUCER LOGICS
const SET_INITIAL_NOTIFICATIONS = 'SET_INITIAL_NOTIFICATIONS';
const ADD_NEW_NOTIFICATION = 'ADD_NEW_NOTIFICATION';

function pushNotificationReducer(state, action) {
  let slicedNotifications;

  switch (action.type) {
    case SET_INITIAL_NOTIFICATIONS:
      return {
        unreadNotifications: action.payload?.data,
        unreadCount: action.payload?.totalRecords
      };

    case ADD_NEW_NOTIFICATION:
      slicedNotifications = state.unreadNotifications?.slice(0, 19);
      return {
        unreadNotifications: [action.payload, ...slicedNotifications],
        unreadCount: state.unreadCount + 1
      };

    default:
      return state;
  }
}

const initialState = {
  unreadNotifications: [],
  unreadCount: 0
};

const NotificationToggle = () => {
  const [showSidebar, setShowSidebar] = useState(false);
  const notifyConn = useSignalRConnection();

  const [{ unreadNotifications, unreadCount }, dispatch] = useReducer(
    pushNotificationReducer,
    initialState
  );

  const handleSidebarClose = () => {
    setShowSidebar(false);
  };

  const { refetch: refetchUnreadNotifications } = useQuery(
    [
      `/api/PushNotification/GetAll?PushNotificationFilterTypes=3&PageNumber=1&PageSize=10`
    ],
    {
      onSuccess: ({ data }) => {
        dispatch({ type: SET_INITIAL_NOTIFICATIONS, payload: data });
      }
    }
  );

  const handlePushNotification = (notification) => {
    if (ERROR_NOTIFICATION_TYPES.includes(notification?.pushNotificationType)) {
      notifyError(`${notification?.message}`);
    } else {
      notifySuccess(`${notification?.message}`);
    }

    dispatch({ type: ADD_NEW_NOTIFICATION, payload: notification });
  };

  useLayoutEffect(() => {
    notifyConn?.on('PushNotification', handlePushNotification);
  }, [notifyConn]);

  return (
    <Dropdown
      show={showSidebar}
      onToggle={() => setShowSidebar((prev) => !prev)}
      className="nav-item dropdown notification_dropdown">
      <Dropdown.Toggle
        className="nav-link i-false c-pointer header-nav-toggle notification_toggle"
        variant="">
        <FaBell />
        {!!unreadCount && (
          <span className="badge badge-pill badge-danger notification_badge">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </Dropdown.Toggle>
      <UnreadNotificationSidebar
        notifications={unreadNotifications}
        refetchNotification={refetchUnreadNotifications}
        handleSidebarClose={handleSidebarClose}
      />
    </Dropdown>
  );
};

export default NotificationToggle;
