// --- other modules ---
import {
  ACCOUNTING_BASE_URL,
  SOCKET_ACCOUNTING_BASE_URL
} from '@/constants/ServerEndpoints';

/**
 * In-app notifications: the bell in the navbar, fed by ONE SignalR hub
 * connection per tab (live push) and the inbox REST endpoints (history +
 * unread count). Every module goes through the same hub; what a notification
 * is about is a field on it (`area`), not a channel the client subscribes to.
 * The backend decides who receives what.
 *
 * Backend contract: docs/notification_hub.md (written by the backend team,
 * live with the Voucher Template reminder). Frontend requests on top of it:
 * docs/notifications-backend-contract.md. Their wire shape is translated in
 * ONE place, notificationAdapter.js, so the rest of this folder stays generic.
 *
 * Switching on:
 * - NOTIFICATION_SERVICE_ENABLED is the kill switch.
 * - With it on, the first inbox call decides: a server without the inbox
 *   endpoints (404/400 - this backend answers an unknown route with 400) hides
 *   the bell for the session and opens no hub connection. So a deployment that
 *   does not have the backend yet shows nothing, instead of a broken bell.
 * - `npm run dev` against such a server shows sample data instead
 *   (SAMPLE_MODE_IN_DEV), so the UI can still be reviewed. Samples are a
 *   dynamic import behind `import.meta.env.DEV` and never ship.
 */
export const NOTIFICATION_SERVICE_ENABLED = true;

export const SAMPLE_MODE_IN_DEV = true;

// The inbox lives in the Accounting API, the hub on the same server. Both base
// URLs already include the API's path base when a deployment has one (the
// backend's local stack serves under `/accounting`), exactly as every other
// accounting call relies on.
export const NOTIFICATION_API_BASE_URL = ACCOUNTING_BASE_URL;
export const NOTIFICATION_HUB_URL = `${SOCKET_ACCOUNTING_BASE_URL}/hubs/notifications`;

// Server -> client methods. The client invokes nothing on the hub and joins
// no group: the server sends to the user id in the JWT.
export const HUB_EVENTS = {
  RECEIVE: 'ReceiveNotification',
  // Requested from the backend, not sent yet (read state from another device).
  // Listening for it is harmless until then.
  READ: 'NotificationsRead'
};

export const NOTIFICATION_API = {
  list: '/api/Notification/GetMyNotifications',
  unreadCount: '/api/Notification/GetUnreadCount',
  markAsRead: '/api/Notification/MarkAsRead',
  markAllAsRead: '/api/Notification/MarkAllAsRead'
};

export const NOTIFICATION_PAGE_SIZE = 20;

// `deliveredAt` arrives as server wall-clock time in UTC+6 with no offset
// ("2026-11-10T14:30:00"). Read as-is, a browser in any other zone would show
// the wrong time, so a timestamp WITHOUT an offset is read as this one. A
// timestamp that carries `Z` or its own offset is used unchanged.
export const SERVER_UTC_OFFSET = '+06:00';

// This connection lives for the whole session, so it retries forever: the
// SignalR default gives up after four attempts (~42s), after which a server
// restart would silently end live updates until the user reloads.
export const RECONNECT_DELAYS_MS = [0, 2000, 10000, 30000];

// The backend does not push read state to other devices yet, so a tab coming
// back into view re-reads the count when its copy is older than this.
// (Tabs of the same browser are kept in step at once over BroadcastChannel.)
export const STALE_AFTER_MS = 60 * 1000;

// Bottom-right keeps live toasts away from the System Health warning, which
// uses the container's default top-right.
export const TOAST_POSITION = 'bottom-right';

// --- priority and where a notification shows ---
// The bell ALWAYS gets every notification: it is the record. `display` only
// decides the interruptions on top of it: `toast`, `dialog` (an interactive
// SweetAlert), both, or neither.
//
// Target design (requested from the backend): it resolves `priority` and
// `display` per recipient - area default -> company setting -> the user's own
// preference - and sends them. The frontend obeys them. Until it does, the
// priority comes from each type's entry in notificationTypes.js and this table
// turns it into `display`.
export const PRIORITY = { LOW: 'low', NORMAL: 'normal', HIGH: 'high' };

export const DEFAULT_DISPLAY_BY_PRIORITY = {
  [PRIORITY.LOW]: [],
  [PRIORITY.NORMAL]: ['toast'],
  [PRIORITY.HIGH]: ['dialog']
};

// This many dialogs waiting at once become ONE summary dialog.
export const DIALOG_SUMMARY_FROM = 2;
export const DIALOG_SUMMARY_LIST_MAX = 5;
// How often a waiting dialog re-checks whether the page is free (no other Swal,
// no open modal, tab visible), and the pause between two dialogs.
export const DIALOG_RETRY_MS = 1500;
// Which notifications already interrupted this browser, per user.
export const DIALOG_SEEN_STORAGE_PREFIX = 'usb.notifications.dialogSeen.';
export const DIALOG_SEEN_LIMIT = 200;

// A server found WITHOUT the inbox is remembered for the browser session, so
// a deployment that lacks the backend is checked once per session, not on
// every reload (each check logs a 400 in the console). Keyed by the API base
// URL; a new session checks again.
export const SERVICE_MISSING_SESSION_KEY = 'usb.notifications.serviceMissing';

// Same-browser tabs tell each other about reads (one channel per user).
export const BROADCAST_CHANNEL_PREFIX = 'usb-notifications-';
