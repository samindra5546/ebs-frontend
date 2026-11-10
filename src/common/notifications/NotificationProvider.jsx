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
import { adaptNotification } from './notificationAdapter';
import {
  fetchNotificationPage,
  fetchUnreadCount,
  isMissingEndpoint,
  markAllNotificationsRead,
  markNotificationsRead
} from './notificationApi';
import {
  BROADCAST_CHANNEL_PREFIX,
  NOTIFICATION_API_BASE_URL,
  NOTIFICATION_SERVICE_ENABLED,
  SAMPLE_MODE_IN_DEV,
  SERVICE_MISSING_SESSION_KEY,
  STALE_AFTER_MS,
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
  resolverOf,
  toastTypeOf
} from './notificationTypes';
import useNotificationHub from './useNotificationHub';

// off      - kill switch off (notificationConfig.js)
// checking - the first inbox call has not answered yet; the bell stays hidden
// live     - the inbox answered (or failed in a way that means it exists)
// missing  - this server has no inbox endpoints: bell hidden, no hub
export const SERVICE_STATUS = {
  OFF: 'off',
  CHECKING: 'checking',
  LIVE: 'live',
  MISSING: 'missing'
};

const NotificationContext = createContext(null);

export const useNotifications = () => useContext(NotificationContext);

// `null` from the server must not read as "0 unread".
const toCount = (value) =>
  value === null || value === undefined || value === ''
    ? undefined
    : Number(value);

const nowIso = () => new Date().toISOString();

const isUnreadItem = (item) => !item?.readAt;

const wasFoundMissing = () => {
  try {
    return (
      sessionStorage.getItem(SERVICE_MISSING_SESSION_KEY) ===
      NOTIFICATION_API_BASE_URL
    );
  } catch {
    return false;
  }
};

const rememberMissing = () => {
  try {
    sessionStorage.setItem(
      SERVICE_MISSING_SESSION_KEY,
      NOTIFICATION_API_BASE_URL
    );
  } catch {
    // Storage unavailable: the next reload simply checks again.
  }
};

const initialServiceStatus = () => {
  if (!NOTIFICATION_SERVICE_ENABLED) return SERVICE_STATUS.OFF;
  return wasFoundMissing() ? SERVICE_STATUS.MISSING : SERVICE_STATUS.CHECKING;
};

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
 * every page. Everything arriving from the backend goes through
 * adaptNotification first; nothing below reads the backend's field names.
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
  const [serviceStatus, setServiceStatus] = useState(initialServiceStatus);

  const userId = userData?.id;
  const canCallApi =
    NOTIFICATION_SERVICE_ENABLED &&
    Boolean(userId) &&
    serviceStatus !== SERVICE_STATUS.MISSING;
  const isLive = serviceStatus === SERVICE_STATUS.LIVE && Boolean(userId);
  // Samples only in `npm run dev`, and only when there is no real inbox.
  const isSampleMode =
    import.meta.env.DEV &&
    SAMPLE_MODE_IN_DEV &&
    (serviceStatus === SERVICE_STATUS.OFF ||
      serviceStatus === SERVICE_STATUS.MISSING);
  const isAvailable = isLive || isSampleMode;

  const stateRef = useRef(state);
  const serviceStatusRef = useRef(serviceStatus);
  useEffect(() => {
    stateRef.current = state;
    serviceStatusRef.current = serviceStatus;
  }, [state, serviceStatus]);

  // The inbox spans every branch the user has; rows carry only branchId.
  const branchNamesRef = useRef({});
  useEffect(() => {
    branchNamesRef.current = Object.fromEntries(
      (userData?.userBranches ?? []).map((branch) => [
        branch?.branchId,
        branch?.branchName
      ])
    );
  }, [userData?.userBranches]);

  const adapt = useCallback(
    (item) =>
      adaptNotification(item, { branchNameById: branchNamesRef.current }),
    []
  );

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

  // Created as soon as the user is known, NOT when the service turns live:
  // the first list load enqueues in the same tick that flips it live, before a
  // live-gated effect could have run.
  useEffect(() => {
    if (!userId) return undefined;
    const queue = createNotificationDialogQueue({
      userId,
      getHandlers: () => dialogHandlersRef.current
    });
    dialogQueueRef.current = queue;
    return () => {
      queue.dispose();
      dialogQueueRef.current = null;
    };
  }, [userId]);

  // Unread rows marked for a dialog, from a list load. The queue skips any the
  // user was already interrupted by, so a reload or reconnect does not re-pop
  // them; one the user missed while offline pops once at the next login.
  const enqueueDialogs = useCallback((items) => {
    const wanted = (items ?? []).filter(
      (item) => isUnreadItem(item) && resolveDisplay(item).dialog
    );
    if (wanted.length) dialogQueueRef.current?.enqueue(wanted);
  }, []);

  // --- read state, same shape from all three sources: the hub
  // (`NotificationsRead`, once the backend sends it), another tab of this
  // browser (BroadcastChannel), and our own MarkAsRead response. ---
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

  // The backend does not push read state to other tabs, so tabs of this
  // browser tell each other. Other devices catch up on their next refresh.
  const channelRef = useRef(null);
  useEffect(() => {
    if (!userId || typeof BroadcastChannel === 'undefined') return undefined;
    const channel = new BroadcastChannel(
      `${BROADCAST_CHANNEL_PREFIX}${userId}`
    );
    channel.onmessage = (event) => receiveRead(event?.data);
    channelRef.current = channel;
    return () => {
      channel.close();
      channelRef.current = null;
    };
  }, [userId, receiveRead]);

  const broadcastRead = useCallback((payload) => {
    try {
      channelRef.current?.postMessage(payload);
    } catch {
      // A closed channel during unmount; nothing to tell.
    }
  }, []);

  // --- loading ---
  // A refresh bumps the generation; a response from an older generation (a
  // slower refresh, or a load-more started before it) is dropped.
  const generationRef = useRef(0);
  const loadingMoreRef = useRef(false);
  const lastRefreshAtRef = useRef(0);

  const refresh = useCallback(async () => {
    if (!canCallApi) return;
    const generation = ++generationRef.current;
    lastRefreshAtRef.current = Date.now();
    dispatch({ type: ACTIONS.LOAD_START });
    try {
      const [page, unreadCount] = await Promise.all([
        fetchNotificationPage(1),
        fetchUnreadCount()
      ]);
      if (generation !== generationRef.current) return;
      const items = page.rows.map(adapt);
      setServiceStatus(SERVICE_STATUS.LIVE);
      dispatch({
        type: ACTIONS.LOAD_SUCCESS,
        page: {
          items,
          unreadCount: unreadCount ?? items.filter(isUnreadItem).length,
          hasMore: page.hasMore
        }
      });
      enqueueDialogs(items);
    } catch (error) {
      if (generation !== generationRef.current) return;
      // Only the FIRST answer can say "no inbox here"; once it has worked, a
      // 400 is an ordinary error.
      if (
        isMissingEndpoint(error) &&
        serviceStatusRef.current !== SERVICE_STATUS.LIVE
      ) {
        rememberMissing();
        setServiceStatus(SERVICE_STATUS.MISSING);
        return;
      }
      // Anything else (500, network, 403) means the inbox exists but failed:
      // show the bell with its error and let the hub keep trying.
      setServiceStatus(SERVICE_STATUS.LIVE);
      dispatch({ type: ACTIONS.LOAD_ERROR });
    }
  }, [canCallApi, adapt, enqueueDialogs]);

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
          page: {
            items: page.rows.map(adapt),
            unreadCount: stateRef.current.unreadCount,
            hasMore: page.hasMore
          },
          pageNumber: nextPage
        });
      else dispatch({ type: ACTIONS.LOAD_MORE_ERROR });
    } catch {
      dispatch({ type: ACTIONS.LOAD_MORE_ERROR });
    } finally {
      loadingMoreRef.current = false;
    }
  }, [isLive, adapt]);

  // --- marking read ---
  // Optimistic; the response's count then wins. On failure re-read the list:
  // the server is the truth.
  const markAsRead = useCallback(
    (notification) => {
      if (!notification?.id || notification.readAt) return;
      const ids = [notification.id];
      dispatch({ type: ACTIONS.MARK_READ, ids, readAt: nowIso() });
      if (!isLive) {
        broadcastRead({ ids });
        return;
      }
      markNotificationsRead(ids)
        .then((unreadCount) => {
          receiveRead({ ids, unreadCount });
          broadcastRead({ ids, unreadCount });
        })
        .catch(refresh);
    },
    [isLive, refresh, receiveRead, broadcastRead]
  );

  const markAllAsRead = useCallback(() => {
    if (!stateRef.current.unreadCount) return;
    dispatch({ type: ACTIONS.MARK_ALL_READ, readAt: nowIso() });
    if (!isLive) {
      broadcastRead({ all: true, unreadCount: 0 });
      return;
    }
    markAllNotificationsRead()
      .then((unreadCount) => {
        receiveRead({ all: true, unreadCount });
        broadcastRead({ all: true, unreadCount });
      })
      .catch(refresh);
  }, [isLive, refresh, receiveRead, broadcastRead]);

  // --- opening ---
  // A target the user's role cannot open is treated as no target: the bell
  // shows the details instead of sending them to "Unauthorized".
  const getOpenTarget = useCallback(
    (notification) => {
      const target = resolveNotificationTarget(notification);
      return target && isActionValidForUser(target.pathname) ? target : null;
    },
    [isActionValidForUser]
  );

  // Async because some types refine their link with a lookup on click (the
  // template reminder needs the template's voucher type). Callers decide from
  // getOpenTarget() whether a row is openable; this only navigates.
  const openNotification = useCallback(
    async (notification) => {
      markAsRead(notification);
      const target = getOpenTarget(notification);
      if (!target) return false;

      let destination = target;
      const resolve = resolverOf(notification);
      if (resolve) {
        try {
          const refined = await resolve(notification);
          if (refined && isActionValidForUser(refined.pathname))
            destination = refined;
        } catch {
          // The lookup failed: the plain target still opens.
        }
      }
      navigate(
        { pathname: destination.pathname, search: destination.search ?? '' },
        { state: destination.state }
      );
      return true;
    },
    [getOpenTarget, isActionValidForUser, markAsRead, navigate]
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
        return item ? isUnreadItem(item) : true;
      },
      canOpen: (notification) => Boolean(getOpenTarget(notification)),
      open: (notification) => void openNotification(notification),
      markRead: markAsRead,
      openPanel: () => setPanelOpen(true)
    };
  }, [openNotification, getOpenTarget, markAsRead]);

  // --- live push ---
  const receive = useCallback(
    (raw) => {
      const notification = adapt(raw);
      if (!notification?.id) return;
      // Same id AND same createdAt = a redelivery. Same id with a newer
      // createdAt = an updated reminder, which may interrupt again.
      const isRepeat = stateRef.current.items.some(
        (item) =>
          item.id === notification.id &&
          item.createdAt === notification.createdAt
      );
      dispatch({ type: ACTIONS.RECEIVE, notification });
      if (isRepeat || notification.readAt) return;

      const display = resolveDisplay(notification);
      if (display.toast) {
        toast(<NotificationToast notification={notification} />, {
          toastId: `notification-${notification.id}`,
          position: TOAST_POSITION,
          type: toastTypeOf(notification.severity),
          onClick: () => void openRef.current(notification)
        });
      }
      if (display.dialog) dialogQueueRef.current?.enqueue([notification]);
    },
    [adapt]
  );

  // Re-reads on EVERY connect, the first one included: SignalR does not
  // replay what was sent while a tab was not connected.
  const hubStatus = useNotificationHub({
    enabled: isLive,
    onNotification: receive,
    onRead: receiveRead,
    onConnected: refresh
  });

  // The first call doubles as the "is there an inbox on this server" check.
  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Other devices do not tell us about reads (yet), so a tab coming back into
  // view after a while re-reads.
  useEffect(() => {
    if (!isLive) return undefined;
    const onVisible = () => {
      if (
        document.visibilityState === 'visible' &&
        Date.now() - lastRefreshAtRef.current > STALE_AFTER_MS
      )
        void refresh();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [isLive, refresh]);

  // DEV-only sample data, in the backend's own wire shape so it goes through
  // the adapter like real rows. `import.meta.env.DEV` is checked here, in this
  // module, so a production build drops the dynamic import entirely.
  useEffect(() => {
    if (!import.meta.env.DEV || !isSampleMode) return undefined;
    let cancelled = false;
    const arrivalTimers = [];

    import('./sampleNotifications')
      .then(({ buildSampleNotifications, SAMPLE_ARRIVALS }) => {
        if (cancelled) return;
        const items = buildSampleNotifications().map(adapt);
        dispatch({
          type: ACTIONS.LOAD_SUCCESS,
          page: {
            items,
            unreadCount: items.filter(isUnreadItem).length,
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
  }, [isSampleMode, adapt, receive, enqueueDialogs]);

  const value = useMemo(
    () => ({
      ...state,
      isAvailable,
      isSampleMode,
      serviceStatus,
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
      isSampleMode,
      serviceStatus,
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
