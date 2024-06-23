import { useMutation, useQuery } from '@tanstack/react-query';
import React, { useEffect, useReducer, useState } from 'react';
import { Dropdown, ListGroup, ListGroupItem } from 'react-bootstrap';
import { FaBell } from 'react-icons/fa';
import { useLocation, useNavigate } from 'react-router-dom';
import { getNotificationActionPath } from '../../../constants/notificationVariables';
import { useUserContext } from '../../../context/UserProvider';
import flightAPI from '../../../flight/helpers/flightAPI';
import NotificationItem from './NotificationItem';

//#region Push Notification Reducer Logic
const SET_INITIAL_NOTIFICATIONS = 'SET_INITIAL_NOTIFICATIONS';
const ADD_NEW_NOTIFICATION = 'ADD_NEW_NOTIFICATION';

function pushNotificationReducer(state, action) {
  let slicedNotifications;

  switch (action.type) {
    case SET_INITIAL_NOTIFICATIONS:
      return {
        unreadNotifications: action.payload?.data?.data,
        unreadCount: action.payload?.data?.totalRecords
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
//#endregion

const NotificationToggle = () => {
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);

  const { search, pathname } = useLocation();
  const { userData } = useUserContext();
  const navigate = useNavigate();

  const [{ unreadNotifications, unreadCount }, dispatch] = useReducer(
    pushNotificationReducer,
    initialState
  );

  const { refetch: refetchUnreadNotifications } = useQuery(
    ['push-notification-for-popover'],
    () =>
      flightAPI(
        '/api/PushNotification/GetAll?PushNotificationFilterTypes=3&PageNumber=1&PageSize=10'
      ),
    {
      onSuccess: ({ data }) => {
        dispatch({ type: SET_INITIAL_NOTIFICATIONS, payload: data });
      }
    }
  );

  const { mutateAsync: readNotificationMutationAsync } = useMutation(
    (payload) => flightAPI.put('/api/PushNotification/Update', payload),
    {
      onSuccess: () => {
        refetchUnreadNotifications();
      }
    }
  );

  const handleViewAllNavigation = () => {
    setShowNotificationPanel(false);
    navigate('/push-notification');
  };

  const handleNavigation = (path) => {
    setShowNotificationPanel(false);
    if (path) navigate(path);
  };

  const handleNotificationRead = async (id) => {
    if (!id) return;
    await readNotificationMutationAsync({ id });
  };

  const handleNotificationOnClick = async (data) => {
    if (!data || !data?.id) return;

    handleNavigation(
      getNotificationActionPath(data?.pushNotificationType, data?.bookingId) |
        '/'
    );

    if (!data?.readTime) {
      handleNotificationRead(data?.id);
    }
  };

  useEffect(() => {
    Notification.requestPermission().then((permission) => {
      setHasPermission(permission === 'granted');
    });
  }, []);

  // useEffect(() => {
  //   if (hasPermission) {
  //     getFirebaseToken()
  //       .then((firebaseToken) => {
  //         if (firebaseToken && userData?.id) {
  //           flightAPI
  //             .post('/api/FcmDeviceMapping/Sync', {
  //               userId: userData?.id,
  //               deviceToken: firebaseToken
  //             })
  //             .then(() => {
  //               setIsSubscribed(true);
  //             })
  //             .catch((err) => console.error('Subscription error: ', err));
  //         }
  //       })
  //       .catch((err) => console.error('Firebase token error: ', err));
  //   }
  // }, [hasPermission, userData?.id]);

  // useEffect(() => {
  //   if (isSubscribed) {
  //     registerOnMessageCallback((payload) => {
  //       if (
  //         !payload?.data ||
  //         !payload?.data?.pushNotificationType ||
  //         !payload?.data?.bookingId
  //       ) {
  //         return;
  //       }

  //       dispatch({ type: ADD_NEW_NOTIFICATION, payload: payload?.data });
  //       toast.success(
  //         <div>
  //           <strong>{payload?.data?.pushNotificationTypeName}.</strong>
  //           <br />
  //           <small>{payload?.data?.message}</small>
  //         </div>,
  //         {
  //           onClick: () => handleNotificationOnClick(payload?.data)
  //         }
  //       );
  //     });
  //   }
  // }, [isSubscribed]);

  // useEffect(() => {
  //   if (pathname !== '/') return;
  //   const notificationDataAsParams = new URLSearchParams(search);
  //   const isBackgroundNotificationClick =
  //     notificationDataAsParams.get('pnAction') === 'pnBgClick';

  //   if (isBackgroundNotificationClick) {
  //     const notificationData = Object.fromEntries(
  //       notificationDataAsParams.entries()
  //     );

  //     handleNotificationOnClick(notificationData);
  //   }
  // }, [search, pathname]);

  return (
    <Dropdown
      id="notification_dropdown"
      align="end"
      show={showNotificationPanel}
      onToggle={() => setShowNotificationPanel((prev) => !prev)}>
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

      <Dropdown.Menu className="p-0 notification_dropdown_popup">
        <ListGroup className="notification_container">
          <ListGroupItem className="notification_header">
            <h6>Notifications</h6>
            <p>
              You have <strong>{unreadCount}</strong> unread messages
            </p>

            {!hasPermission && (
              <small className="text-warning">
                To enable push notifications, please{' '}
                <a
                  href="https://support.google.com/chrome/answer/3220216?co=GENIE.Platform%3DDesktop&hl=en"
                  target="_blank"
                  rel="noreferrer"
                  className="text-accent">
                  follow this instructions
                </a>
                .
              </small>
            )}
          </ListGroupItem>

          <div className="notification_container_list">
            {unreadNotifications.map((notification) => (
              <NotificationItem
                key={notification?.id}
                notification={notification}
                handleNotificationOnClick={handleNotificationOnClick}
                handleNotificationRead={handleNotificationRead}
              />
            ))}
          </div>

          <ListGroupItem
            action
            onClick={handleViewAllNavigation}
            className="notification_all_view">
            <p>View all notifications</p>
          </ListGroupItem>
        </ListGroup>
      </Dropdown.Menu>
    </Dropdown>
  );
};

export default NotificationToggle;
