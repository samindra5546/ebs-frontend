// --- third-party packages ---
import { formatDistanceToNowStrict, isValid } from 'date-fns';
import Swal from 'sweetalert2';

// --- local ---
import {
  DIALOG_RETRY_MS,
  DIALOG_SEEN_LIMIT,
  DIALOG_SEEN_STORAGE_PREFIX,
  DIALOG_SUMMARY_FROM,
  DIALOG_SUMMARY_LIST_MAX
} from './notificationConfig';
import { moduleOf } from './notificationTypes';
import './notificationDialog.css';

/**
 * Interactive SweetAlert dialogs for notifications whose `display` includes
 * `dialog` (high priority by default). Plain JS, not React: SweetAlert2 is a
 * page-wide singleton, and the rules below are about that singleton.
 *
 * - NEVER over another Swal. Swal.fire() while one is open REPLACES it and
 *   resolves the open one's promise as dismissed, so a notification arriving
 *   mid "Delete this voucher?" would silently cancel that confirm. Wait.
 * - Never over an open react-bootstrap modal: its focus enforcement pulls focus
 *   back out of the Swal and the dialog's buttons stop working by keyboard.
 * - Not while the tab is hidden: it would be gone before anyone saw it.
 * - Two or more waiting = ONE summary dialog, not a chain of pop-ups.
 * - Each notification interrupts at most once per browser ("seen" is stored),
 *   so a reload, a reconnect or a second tab does not pop it again. It stays
 *   unread in the bell until someone acts on it.
 */

const SEVERITY_ICONS = ['info', 'success', 'warning', 'error'];

// title/message are backend text shown inside Swal's `html`: always escaped.
const escapeHtml = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (ch) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      })[ch]
  );

const timeAgo = (value) => {
  const date = value ? new Date(value) : null;
  return date && isValid(date)
    ? formatDistanceToNowStrict(date, { addSuffix: true })
    : '';
};

// A reminder (groupKey) is updated in place with a new createdAt, and each
// update may interrupt again. Any other notification interrupts once, by id.
const seenKey = (notification) =>
  notification.groupKey
    ? `${notification.id}:${notification.createdAt ?? ''}`
    : String(notification.id);

const storageKey = (userId) => `${DIALOG_SEEN_STORAGE_PREFIX}${userId}`;

const readSeen = (userId) => {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey(userId)));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};

const markSeen = (userId, notifications) => {
  try {
    const keys = [...readSeen(userId), ...notifications.map(seenKey)];
    localStorage.setItem(
      storageKey(userId),
      JSON.stringify([...new Set(keys)].slice(-DIALOG_SEEN_LIMIT))
    );
  } catch {
    // Storage unavailable: the dialog may show again after a reload. Harmless.
  }
};

const BASE_OPTIONS = {
  allowOutsideClick: false,
  // Escape = "Later": the notification stays unread in the bell.
  allowEscapeKey: true,
  showCancelButton: true,
  cancelButtonText: 'Later',
  customClass: { popup: 'notification-dialog' },
  didOpen: (popup) => popup.setAttribute('data-testid', 'notification-dialog')
};

const singleHtml = (notification, moduleInfo) => {
  const meta = [
    moduleInfo.label,
    notification.branchName,
    notification.referenceCode,
    timeAgo(notification.createdAt)
  ]
    .filter(Boolean)
    .map(escapeHtml)
    .join(' &middot; ');

  return [
    notification.message &&
      `<p class="notification-dialog-message">${escapeHtml(
        notification.message
      )}</p>`,
    `<p class="notification-dialog-meta">${meta}</p>`
  ]
    .filter(Boolean)
    .join('');
};

const showSingle = async (notification, handlers) => {
  const moduleInfo = moduleOf(notification);
  const canOpen = handlers.canOpen(notification);

  const result = await Swal.fire({
    ...BASE_OPTIONS,
    icon: SEVERITY_ICONS.includes(notification.severity)
      ? notification.severity
      : 'info',
    titleText: notification.title,
    html: singleHtml(notification, moduleInfo),
    confirmButtonText: canOpen
      ? `Open ${moduleInfo.label.toLowerCase()}`
      : 'Mark as read',
    showDenyButton: canOpen,
    denyButtonText: 'Mark as read'
  });

  if (result.isConfirmed) {
    if (canOpen) handlers.open(notification);
    else handlers.markRead(notification);
  } else if (result.isDenied) {
    handlers.markRead(notification);
  }
  // Later, Escape, or replaced by another part of the app opening a Swal:
  // nothing to do - it is still unread in the bell.
};

const showSummary = async (notifications, handlers) => {
  const listed = notifications
    .slice(0, DIALOG_SUMMARY_LIST_MAX)
    .map((n) => `<li>${escapeHtml(n.title)}</li>`);
  const more = notifications.length - listed.length;
  if (more > 0) listed.push(`<li>and ${more} more</li>`);

  const result = await Swal.fire({
    ...BASE_OPTIONS,
    icon: 'info',
    titleText: `${notifications.length} notifications need your attention`,
    html: `<ul class="notification-dialog-list">${listed.join('')}</ul>`,
    confirmButtonText: 'Show notifications'
  });

  if (result.isConfirmed) handlers.openPanel();
};

/**
 * `getHandlers()` is read at show time (not enqueue time), so permissions and
 * read state are current:
 * { isUnread(id), canOpen(n), open(n), markRead(n), openPanel() }
 */
export const createNotificationDialogQueue = ({ userId, getHandlers }) => {
  const pending = [];
  let isShowing = false;
  let retryTimer = null;
  let disposed = false;

  const isBlocked = () =>
    document.visibilityState === 'hidden' ||
    Swal.isVisible() ||
    Boolean(document.querySelector('.modal.show'));

  // Drop what was read meanwhile (here or in another tab) or already shown
  // (another tab got there first), then take one - or all, as a summary.
  const take = () => {
    const { isUnread } = getHandlers();
    const seen = new Set(readSeen(userId));
    for (let i = pending.length - 1; i >= 0; i -= 1) {
      if (!isUnread(pending[i].id) || seen.has(seenKey(pending[i])))
        pending.splice(i, 1);
    }
    if (pending.length >= DIALOG_SUMMARY_FROM) return pending.splice(0);
    return pending.length ? [pending.shift()] : [];
  };

  const scheduleDrain = () => {
    if (retryTimer || disposed) return;
    retryTimer = setTimeout(() => {
      retryTimer = null;
      drain();
    }, DIALOG_RETRY_MS);
  };

  const drain = () => {
    if (disposed || isShowing || !pending.length) return;
    if (isBlocked()) {
      scheduleDrain();
      return;
    }
    const batch = take();
    if (!batch.length) return;

    markSeen(userId, batch);
    isShowing = true;
    const handlers = getHandlers();
    const shown =
      batch.length === 1
        ? showSingle(batch[0], handlers)
        : showSummary(batch, handlers);

    shown
      .catch(() => {})
      .finally(() => {
        isShowing = false;
        // A breath between dialogs, and Swal is still animating out now.
        scheduleDrain();
      });
  };

  const onVisibilityChange = () => {
    if (document.visibilityState === 'visible') drain();
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  return {
    enqueue(notifications) {
      const seen = new Set(readSeen(userId));
      notifications.forEach((notification) => {
        const key = seenKey(notification);
        if (seen.has(key) || pending.some((p) => seenKey(p) === key)) return;
        pending.push(notification);
      });
      drain();
    },
    dispose() {
      disposed = true;
      clearTimeout(retryTimer);
      pending.length = 0;
      document.removeEventListener('visibilitychange', onVisibilityChange);
    }
  };
};
