import { useInfiniteQuery, useMutation } from '@tanstack/react-query';
import { useEffect, useReducer, useState } from 'react';
import { Dropdown, ListGroup, ListGroupItem } from 'react-bootstrap';
import { FaBell } from 'react-icons/fa';
import { useInView } from 'react-intersection-observer';
import { useNavigate } from 'react-router-dom';
import { getNotificationActionPath } from '../../../constants/notificationVariables';
import flightAPI from '../../../flight/helpers/flightAPI';
import NotificationItem from './NotificationItem';
import PushNotificationListener from './PushNotificationListener';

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

            <PushNotificationListener
              handleNotificationOnClickAsync={handleNotificationOnClickAsync}
              handleNewNotificationInsert={handleNewNotificationInsert}
            />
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
