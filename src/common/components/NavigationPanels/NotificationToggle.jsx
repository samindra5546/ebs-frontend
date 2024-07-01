import { useInfiniteQuery, useMutation } from '@tanstack/react-query';
import { useEffect, useReducer, useState } from 'react';
import { Dropdown, ListGroup, ListGroupItem } from 'react-bootstrap';
import { FaBell } from 'react-icons/fa';
import { useInView } from 'react-intersection-observer';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getNotificationActionPath } from '../../../constants/notificationVariables';
import { useUserContext } from '../../../context/UserProvider';
import flightAPI from '../../../flight/helpers/flightAPI';
import {
  getFirebaseToken,
  registerOnMessageCallback
} from '../../../utilities/firebaseFcm';
import NotificationItem from './NotificationItem';

//#region Push Notification Reducer Logic
const SET_API_PUSH_NOTIFICATION_LIST = 'SET_API_PUSH_NOTIFICATION_LIST';
const INSERT_LIVE_PUSH_NOTIFICATION = 'INSERT_LIVE_PUSH_NOTIFICATION';

function pushNotificationReducer(state, action) {
  switch (action?.type) {
    case SET_API_PUSH_NOTIFICATION_LIST:
      const mergedList = action.payload?.reduce(
        (acc, page = {}) => acc.concat(page?.data || []),
        []
      );
      const totalRecords = action.payload?.[0]?.totalRecords || 0;
      return {
        unreadNotifications: mergedList,
        unreadCount: totalRecords
      };

    case INSERT_LIVE_PUSH_NOTIFICATION:
      const slicedNotifications = state?.unreadNotifications?.slice(0, 19);
      return {
        unreadNotifications: [action?.payload, ...slicedNotifications],
        unreadCount: state?.unreadCount + 1
      };

    default:
      return state;
  }
}
//#endregion

const NotificationToggle = () => {
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();

  const { pathname } = useLocation();
  const { userData } = useUserContext();
  const [ref, inView] = useInView();
  const navigate = useNavigate();

  const [
    { unreadNotifications = [], unreadCount = 0 } = {},
    notificationDispatcher
  ] = useReducer(pushNotificationReducer);

  const {
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch: refetchNotifications
  } = useInfiniteQuery({
    queryKey: ['/api/PushNotification/GetAllByUser'],
    staleTime: 5 * 60 * 1000,
    cacheTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: true,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    queryFn: ({ pageParam = 1, queryKey, signal }) =>
      flightAPI(`${queryKey[0]}?PageNumber=${pageParam}&PageSize=10`, {
        signal
      }).then((res) => res?.data?.data),
    getNextPageParam: (lastPage = {}, allPages = []) =>
      lastPage?.hasNextPage ? allPages?.length + 1 : undefined,
    onSuccess: ({ pages = [] }) => {
      notificationDispatcher({
        type: SET_API_PUSH_NOTIFICATION_LIST,
        payload: pages
      });
    }
  });

  useEffect(() => {
    if (inView && hasNextPage) {
      fetchNextPage();
    }
  }, [inView]);

  useEffect(() => {
    Notification.requestPermission().then((permission) => {
      setHasPermission(permission === 'granted');
    });
  }, []);

  useEffect(() => {
    if (hasPermission) {
      getFirebaseToken()
        .then((firebaseToken) => {
          if (firebaseToken && userData?.id) {
            flightAPI
              .post('/api/FcmDeviceMapping/Sync', {
                deviceToken: firebaseToken
              })
              .then(() => setIsSubscribed(true))
              .catch((err) => console.error('Subscription error: ', err));
          }
        })
        .catch((err) => console.error('Firebase token error: ', err));
    }
  }, [hasPermission, userData?.id]);

  useEffect(() => {
    if (isSubscribed) {
      registerOnMessageCallback((payload) => {
        const { data = {} } = payload || {};
        if (data?.pushNotificationType && data?.bookingId) {
          console.info('Foreground Notification: ', data);
          handleNewNotificationInsert(data);
          toast.success(
            <div>
              <strong>{data?.pushNotificationTypeName}.</strong>
              <br />
              <small>{data?.message}</small>
            </div>,
            {
              onClick: () => handleNotificationOnClickAsync(data)
            }
          );
        }
      });
    }
  }, [isSubscribed]);

  useEffect(() => {
    if (pathname === '/') {
      const notificationBase64 = searchParams.get('pnBgClick');
      if (notificationBase64) {
        setSearchParams();
        try {
          const decodedData = JSON.parse(atob(notificationBase64));
          console.info('Background Notification: ', decodedData);
          handleNotificationOnClickAsync(decodedData);
        } catch (error) {
          console.error('Failed to decode and parse notification data:', error);
        }
      }
    }
  }, []);

  const { mutateAsync: readNotificationMutationAsync } = useMutation(
    (payload) => flightAPI.put('/api/PushNotification/Update', payload),
    {
      onSuccess: refetchNotifications
    }
  );

  const handleNavigation = (path) => {
    setShowNotificationPanel(false);
    if (path) navigate(path);
  };

  const handleNotificationReadAsync = async (id) => {
    if (id) await readNotificationMutationAsync({ id });
  };

  const handleNotificationOnClickAsync = async (data) => {
    if (!isNaN(data?.id) && data?.id > 0) {
      handleNavigation(
        getNotificationActionPath(data.pushNotificationType, data.bookingId) ||
          '/'
      );

      if (!data?.readTime) await handleNotificationReadAsync(data?.id);
    }
  };

  const handleNewNotificationInsert = (pnDto) => {
    notificationDispatcher({
      type: INSERT_LIVE_PUSH_NOTIFICATION,
      payload: pnDto
    });
  };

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
            {unreadNotifications?.map((notification, idx) => (
              <NotificationItem
                key={`${notification?.id}_${idx + 1}`}
                notificationData={notification}
                handleNotificationReadAsync={handleNotificationReadAsync}
                handleNotificationOnClickAsync={handleNotificationOnClickAsync}
              />
            ))}

            {!!hasNextPage && (
              <div className="load_more_container">
                <button
                  type="button"
                  className="btn btn-primary load_more_btn"
                  ref={ref}
                  disabled={isFetchingNextPage}
                  onClick={() => fetchNextPage()}>
                  {isFetchingNextPage
                    ? 'Fetching more notifications...'
                    : hasNextPage
                      ? 'Fetch More Notification'
                      : 'No more notifications'}
                </button>
              </div>
            )}
          </div>

          <ListGroupItem
            action
            onClick={() => handleNavigation('/push-notification')}
            className="notification_all_view">
            <p>View all notifications</p>
          </ListGroupItem>
        </ListGroup>
      </Dropdown.Menu>
    </Dropdown>
  );
};

export default NotificationToggle;
