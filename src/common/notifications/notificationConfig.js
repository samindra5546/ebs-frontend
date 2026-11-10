// --- other modules ---
import { SOCKET_ACCOUNTING_BASE_URL } from '@/constants/ServerEndpoints';

/**
 * In-app notifications: the bell in the navbar, fed by ONE SignalR hub
 * connection per tab (live push) and ONE REST endpoint (history + unread
 * count). Every module - accounting, requisition, asset, reconciliation - goes
 * through the same hub; the module is a field on the notification, not a
 * channel the client subscribes to. The backend decides who receives what.
 *
 * Built 2026-11-10 ahead of the backend. Until the backend ships:
 * - NOTIFICATION_SERVICE_ENABLED stays false, so nothing connects or fetches;
 * - a production build does not render the bell at all;
 * - `npm run dev` shows the bell with sample data (SAMPLE_MODE_IN_DEV) so the
 *   UI can be reviewed in both themes. The samples are a dynamic import behind
 *   `import.meta.env.DEV`, so they never reach a production bundle.
 */
export const NOTIFICATION_SERVICE_ENABLED = false;

export const SAMPLE_MODE_IN_DEV = true;

// Static expression on purpose: Vite folds it to `false` in a production build
// and drops the sample-data import with it.
export const NOTIFICATION_SAMPLE_MODE =
  import.meta.env.DEV && SAMPLE_MODE_IN_DEV && !NOTIFICATION_SERVICE_ENABLED;

// One service hosts the hub AND the history endpoints for every module.
// PLACEHOLDER until the backend confirms the host: today it is the server that
// already runs the import-progress hub (`/hubs/import`, see useSocket.js).
export const NOTIFICATION_BASE_URL = SOCKET_ACCOUNTING_BASE_URL;

export const NOTIFICATION_HUB_PATH = '/hubs/notifications';

// Server -> client methods. The client invokes nothing on the hub: recipients
// are addressed server-side (Clients.User), so there is no group to join and
// nothing to re-join after a reconnect.
export const HUB_EVENTS = {
  RECEIVE: 'ReceiveNotification',
  READ: 'NotificationsRead'
};

export const NOTIFICATION_API = {
  list: '/api/Notification/GetAll',
  markAsRead: '/api/Notification/MarkAsRead',
  markAllAsRead: '/api/Notification/MarkAllAsRead'
};

export const NOTIFICATION_PAGE_SIZE = 20;

// This connection lives for the whole session, so it retries forever: the
// SignalR default gives up after four attempts (~42s), after which a server
// restart would silently end live updates until the user reloads.
export const RECONNECT_DELAYS_MS = [0, 2000, 10000, 30000];

// Bottom-right keeps live toasts away from the System Health warning, which
// uses the container's default top-right.
export const TOAST_POSITION = 'bottom-right';

// --- priority and where a notification shows ---
// The bell ALWAYS gets every notification: it is the record. `display` only
// decides the interruptions on top of it: `toast`, `dialog` (an interactive
// SweetAlert), both, or neither.
//
// The backend resolves `display` per notification (type default -> company
// admin setting -> the user's own preference, unless the admin locked it) and
// sends it. The frontend obeys it and never second-guesses it. This table is
// only the fallback for a notification that arrives without `display`.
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
