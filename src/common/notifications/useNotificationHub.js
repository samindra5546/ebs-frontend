// --- third-party packages ---
import { useEffect, useRef, useState } from 'react';
import * as signalR from '@microsoft/signalr';

// --- other modules ---
import { getAccessToken } from '@/utilities/localStorage';

// --- local ---
import {
  HUB_EVENTS,
  NOTIFICATION_BASE_URL,
  NOTIFICATION_HUB_PATH,
  RECONNECT_DELAYS_MS
} from './notificationConfig';

export const HUB_STATUS = {
  OFF: 'off',
  CONNECTING: 'connecting',
  CONNECTED: 'connected',
  RECONNECTING: 'reconnecting'
};

// Up to 20% jitter, so every open tab does not hit a restarted server in the
// same second.
const retryDelay = (attempt) => {
  const base =
    RECONNECT_DELAYS_MS[Math.min(attempt, RECONNECT_DELAYS_MS.length - 1)];
  return base + Math.round(base * 0.2 * Math.random());
};

/**
 * One app-wide connection to the notification hub. Mounted once per session
 * by NotificationProvider (outside the per-page `key={pathname}` remount).
 *
 * `onConnected` fires after EVERY successful connect, first one included:
 * SignalR does not replay what was sent while a client was disconnected, so
 * the caller re-reads the list each time rather than trusting the push alone.
 */
const useNotificationHub = ({
  enabled,
  onNotification,
  onRead,
  onConnected
}) => {
  const [status, setStatus] = useState(HUB_STATUS.OFF);

  // Handlers are read through a ref so a new callback identity never tears the
  // connection down (same reasoning as the token ref in useSocket.js).
  const handlersRef = useRef({ onNotification, onRead, onConnected });
  useEffect(() => {
    handlersRef.current = { onNotification, onRead, onConnected };
  }, [onNotification, onRead, onConnected]);

  useEffect(() => {
    if (!enabled) {
      setStatus(HUB_STATUS.OFF);
      return undefined;
    }

    // Set by the cleanup: stop() during start() rejects start(), and closing
    // fires onclose - neither is a real failure when unmounting.
    let disposed = false;
    let retryTimer = null;

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${NOTIFICATION_BASE_URL}${NOTIFICATION_HUB_PATH}`, {
        // Called on every (re)connect, so a reconnect uses the CURRENT token,
        // not the one from when the page loaded.
        accessTokenFactory: () => getAccessToken()
      })
      .withAutomaticReconnect({
        nextRetryDelayInMilliseconds: ({ previousRetryCount }) =>
          retryDelay(previousRetryCount)
      })
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    connection.on(HUB_EVENTS.RECEIVE, (notification) =>
      handlersRef.current.onNotification?.(notification)
    );
    connection.on(HUB_EVENTS.READ, (payload) =>
      handlersRef.current.onRead?.(payload)
    );

    connection.onreconnecting(() => {
      if (!disposed) setStatus(HUB_STATUS.RECONNECTING);
    });

    connection.onreconnected(() => {
      if (disposed) return;
      setStatus(HUB_STATUS.CONNECTED);
      handlersRef.current.onConnected?.();
    });

    // Automatic reconnect does not cover the FIRST start() - a server that is
    // down at page load would otherwise never be retried - nor a close the
    // server initiated without an error. Both land here.
    const start = (attempt) => {
      setStatus(
        attempt === 0 ? HUB_STATUS.CONNECTING : HUB_STATUS.RECONNECTING
      );
      connection
        .start()
        .then(() => {
          if (disposed) return;
          setStatus(HUB_STATUS.CONNECTED);
          handlersRef.current.onConnected?.();
        })
        .catch(() => {
          if (disposed) return;
          retryTimer = setTimeout(
            () => start(attempt + 1),
            retryDelay(attempt + 1)
          );
        });
    };

    connection.onclose(() => {
      if (disposed) return;
      start(1);
    });

    start(0);

    return () => {
      disposed = true;
      clearTimeout(retryTimer);
      connection.stop();
    };
  }, [enabled]);

  return status;
};

export default useNotificationHub;
