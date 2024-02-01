import { useQuery } from '@tanstack/react-query';
import React, { useLayoutEffect, useReducer, useState } from 'react';
import { Dropdown } from 'react-bootstrap';
import { FaBell } from 'react-icons/fa';
import {
  notifyError,
  notifySuccess
} from '../../../flight/components/SharedLayouts/Toaster';
import useSignalR from '../../../flight/hooks/useSignalR';
import UnreadNotificationSidebar from './UnreadNotificationSidebar';

// REDUCER LOGICS
function pushNotificationReducer(state, action) {
  let slicedNotifications;

  switch (action.type) {
    case 'SET_INITIAL_NOTIFICATIONS':
      return {
        unreadNotifications: action.payload?.data,
        unreadCount: action.payload?.totalRecords
      };

    case 'ADD_NOTIFICATION':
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
  const notifyConn = useSignalR();
  const [{ unreadNotifications, unreadCount }, dispatch] = useReducer(
    pushNotificationReducer,
    initialState
  );

  const handleSidebarClose = () => {
    setShowSidebar(false);
  };

  const {
    data: { data: notificationData } = {},
    refetch: refetchUnreadNotifications
  } = useQuery([
    `/api/PushNotification/GetAll?PushNotificationFilterTypes=3&PageNumber=1&PageSize=10`
  ]);

  useLayoutEffect(() => {
    dispatch({ type: 'SET_INITIAL_NOTIFICATIONS', payload: notificationData });
  }, [notificationData]);

  const handlePushNotification = (notification) => {
    if ([100].includes(notification?.pushNotificationType)) {
      notifyError(`${notification?.message}`);
    } else {
      notifySuccess(`${notification?.message}`);
    }

    dispatch({ type: 'ADD_NOTIFICATION', payload: notification });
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
