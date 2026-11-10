// --- third-party packages ---
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState
} from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

// --- other modules ---
import { useUserContext } from '@/context/UserProvider';

// --- local ---
import {
  fetchNotificationPage,
  markAllNotificationsRead,
  markNotificationsRead
} from './notificationApi';
import {
  NOTIFICATION_SAMPLE_MODE,
  NOTIFICATION_SERVICE_ENABLED,
  TOAST_POSITION
} from './notificationConfig';
import { createNotificationDialogQueue } from './notificationDialog';
import {
  ACTIONS,
  initialNotificationState,
  notificationReducer
} from './notificationReducer';
import {
  resolveDisplay,
  resolveNotificationTarget,
  toastTypeOf
} from './notificationTypes';
import useNotificationHub from './useNotificationHub';

const NotificationContext = createContext(null);

export const useNotifications = () => useContext(NotificationContext);

// `null` from the server must not read as "0 unread".
const toCount = (value) =>
  value === null || value === undefined || value === ''
    ? undefined
    : Number(value);

const nowIso = () => new Date().toISOString();

// Rendered by the ToastContainer in ThemeContext, which sits OUTSIDE the
// router and UserProvider: no hooks in here, everything arrives as props.
const NotificationToast = ({ notification }) => (
  <div data-testid="notification-toast">
    <div className="fw-semibold">{notification.title}</div>
    {notification.message && (
      <div className="small mt-1">{notification.message}</div>
    )}
  </div>
);

/**
 * Session-wide notification state for the navbar bell. Mounted once in
 * AuthorizedOutlet, outside the per-page remount, so one hub connection serves
 * every page. See notificationConfig.js for the on/off switches.
 */
const NotificationProvider = ({ children }) => {
  const { userData, isActionValidForUser } = useUserContext();
  const navigate = useNavigate();
  const [state, dispatch] = useReducer(
    notificationReducer,
    initialNotificationState
  );

  // Lives here, not in the bell, so a summary dialog can open the panel.
  const [isPanelOpen, setPanelOpen] = useState(false);

  const userId = userData?.id;
  const isLive = NOTIFICATION_SERVICE_ENABLED && Boolean(userId);
  const isAvailable = NOTIFICATION_SERVICE_ENABLED || NOTIFICATION_SAMPLE_MODE;

  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // --- dialogs (display: 'dialog') ---
  // The queue is plain JS and outlives renders; it reads these handlers when
  // it actually shows a dialog. Safe no-ops until the real ones are set below.
  const dialogQueueRef = useRef(null);
  const dialogHandlersRef = useRef({
    isUnread: () => true,
    canOpen: () => false,
    open: () => false,
    markRead: () => {},
    openPanel: () => {}
  });

  useEffect(() => {
    if (!userId || !isAvailable) return undefined;
    const queue = createNotificationDialogQueue({
      userId,
      getHandlers: () => dialogHandlersRef.current
    });
    dialogQueueRef.current = queue;
    return () => {
      queue.dispose();
      dialogQueueRef.current = null;
    };
  }, [userId, isAvailable]);

  // Unread rows marked for a dialog, from a list load. The queue skips any the
  // user was already interrupted by, so a reload or reconnect does not re-pop
  // them; one the user missed while offline pops once at the next login.
  const enqueueDialogs = useCallback((items) => {
    const wanted = (items ?? []).filter(
      (item) => !item?.readAt && resolveDisplay(item).dialog
    );
    if (wanted.length) dialogQueueRef.current?.enqueue(wanted);
  }, []);

  // A refresh bumps the generation; a response from an older generation (a
  // slower refresh, or a load-more started before it) is dropped.
  const generationRef = useRef(0);
  const loadingMoreRef = useRef(false);

  const refresh = useCallback(async () => {
    if (!isLive) return;
    const generation = ++generationRef.current;
    dispatch({ type: ACTIONS.LOAD_START });
    try {
      const page = await fetchNotificationPage(1);
      if (generation !== generationRef.current) return;
      dispatch({ type: ACTIONS.LOAD_SUCCESS, page });
      enqueueDialogs(page.items);
    } catch {
      if (generation === generationRef.current)
        dispatch({ type: ACTIONS.LOAD_ERROR });
    }
  }, [isLive, enqueueDialogs]);

  const loadMore = useCallback(async () => {
    const { hasMore, pageNumber } = stateRef.current;
    if (!isLive || !hasMore || loadingMoreRef.current) return;
    loadingMoreRef.current = true;
    const generation = generationRef.current;
    const nextPage = pageNumber + 1;
    dispatch({ type: ACTIONS.LOAD_MORE_START });
    try {
      const page = await fetchNotificationPage(nextPage);
      if (generation === generationRef.current)
        dispatch({
          type: ACTIONS.LOAD_MORE_SUCCESS,
          page,
          pageNumber: nextPage
        });
      else dispatch({ type: ACTIONS.LOAD_MORE_ERROR });
    } catch {
      dispatch({ type: ACTIONS.LOAD_MORE_ERROR });
    } finally {
      loadingMoreRef.current = false;
    }
  }, [isLive]);

  // Optimistic. On failure re-read the list: the server is the truth, and the
  // tick would otherwise stay wrong until the next reload.
  const markAsRead = useCallback(
    (notification) => {
      if (!notification?.id || notification.readAt) return;
      dispatch({
        type: ACTIONS.MARK_READ,
        ids: [notification.id],
        readAt: nowIso()
      });
      if (isLive) markNotificationsRead([notification.id]).catch(refresh);
    },
    [isLive, refresh]
  );

  const markAllAsRead = useCallback(() => {
    if (!stateRef.current.unreadCount) return;
    dispatch({ type: ACTIONS.MARK_ALL_READ, readAt: nowIso() });
    if (isLive) markAllNotificationsRead().catch(refresh);
  }, [isLive, refresh]);

  // A target the user's role cannot open is treated as no target: the bell
  // shows the details instead of sending them to "Unauthorized".
  const getOpenTarget = useCallback(
    (notification) => {
      const target = resolveNotificationTarget(notification);
      return target && isActionValidForUser(target.pathname) ? target : null;
    },
    [isActionValidForUser]
  );

  const openNotification = useCallback(
    (notification) => {
      markAsRead(notification);
      const target = getOpenTarget(notification);
      if (target) navigate(target.pathname, { state: target.state });
      return Boolean(target);
    },
    [getOpenTarget, markAsRead, navigate]
  );

  // A toast outlives the render that created it, so its click goes through a
  // ref to the latest opener (permissions may have loaded since).
  const openRef = useRef(openNotification);
  useEffect(() => {
    openRef.current = openNotification;
    dialogHandlersRef.current = {
      // Not in the list yet = it just arrived = unread.
      isUnread: (id) => {
        const item = stateRef.current.items.find((row) => row.id === id);
        return item ? !item.readAt : true;
      },
      canOpen: (notification) => Boolean(getOpenTarget(notification)),
      open: openNotification,
      markRead: markAsRead,
      openPanel: () => setPanelOpen(true)
    };
  }, [openNotification, getOpenTarget, markAsRead]);

  const receive = useCallback((notification) => {
    if (!notification?.id) return;
    // Same id AND same createdAt = a redelivery. Same id with a newer
    // createdAt = an updated reminder, which may interrupt again.
    const isRepeat = stateRef.current.items.some(
      (item) =>
        item.id === notification.id && item.createdAt === notification.createdAt
    );
    dispatch({ type: ACTIONS.RECEIVE, notification });
    if (isRepeat || notification.readAt) return;

    const display = resolveDisplay(notification);
    if (display.toast) {
      toast(<NotificationToast notification={notification} />, {
        toastId: `notification-${notification.id}`,
        position: TOAST_POSITION,
        type: toastTypeOf(notification.severity),
        onClick: () => openRef.current(notification)
      });
    }
    if (display.dialog) dialogQueueRef.current?.enqueue([notification]);
  }, []);

  // Read in another tab or device. The server's count is authoritative.
  const receiveRead = useCallback((payload) => {
    const unreadCount = toCount(payload?.unreadCount);
    if (payload?.all) {
      dispatch({ type: ACTIONS.MARK_ALL_READ, readAt: nowIso(), unreadCount });
      return;
    }
    dispatch({
      type: ACTIONS.MARK_READ,
      ids: payload?.ids ?? [],
      readAt: nowIso(),
      unreadCount
    });
  }, []);

  const hubStatus = useNotificationHub({
    enabled: isLive,
    onNotification: receive,
    onRead: receiveRead,
    onConnected: refresh
  });

  // Also fetched without waiting for the hub, so the bell still fills when the
  // live connection cannot be made.
  useEffect(() => {
    void refresh();
  }, [refresh]);

  // DEV-only sample data. `import.meta.env.DEV` is checked here, in this
  // module, so a production build drops the dynamic import entirely.
  useEffect(() => {
    if (!import.meta.env.DEV || !NOTIFICATION_SAMPLE_MODE) return undefined;
    let cancelled = false;
    const arrivalTimers = [];

    import('./sampleNotifications')
      .then(({ buildSampleNotifications, SAMPLE_ARRIVALS }) => {
        if (cancelled) return;
        const items = buildSampleNotifications();
        dispatch({
          type: ACTIONS.LOAD_SUCCESS,
          page: {
            items,
            unreadCount: items.filter((item) => !item.readAt).length,
            hasMore: false
          }
        });
        enqueueDialogs(items);
        SAMPLE_ARRIVALS.forEach(({ afterMs, build }) =>
          arrivalTimers.push(setTimeout(() => receive(build()), afterMs))
        );
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      arrivalTimers.forEach(clearTimeout);
    };
  }, [receive, enqueueDialogs]);

  const value = useMemo(
    () => ({
      ...state,
      isAvailable,
      isSampleMode: NOTIFICATION_SAMPLE_MODE,
      hubStatus,
      isPanelOpen,
      setPanelOpen,
      refresh,
      loadMore,
      markAsRead,
      markAllAsRead,
      openNotification,
      getOpenTarget
    }),
    [
      state,
      isAvailable,
      hubStatus,
      isPanelOpen,
      refresh,
      loadMore,
      markAsRead,
      markAllAsRead,
      openNotification,
      getOpenTarget
    ]
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export default NotificationProvider;
