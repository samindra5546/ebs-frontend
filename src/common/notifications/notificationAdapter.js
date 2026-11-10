// --- local ---
import { PRIORITY, SERVER_UTC_OFFSET } from './notificationConfig';
import { NOTIFICATION_AREA_NAMES, typeInfoOf } from './notificationTypes';

/**
 * The ONE place that knows the backend's wire shape (docs/notification_hub.md,
 * `NotificationInboxItemDto`, used by both the hub push and GetMyNotifications).
 * Everything else in this folder works on the shape returned here, so a
 * backend change is a change to this file only.
 *
 *   backend                          ->  frontend
 *   id (inbox row id, MarkAsRead)    ->  id
 *   area: 9                          ->  type: 'AccountingTemplateReminder'
 *                                         (areaName / type if the backend sends one)
 *   deliveredAt (UTC+6, no offset)   ->  createdAt (ISO instant)
 *   isRead + readAt                  ->  readAt (null = unread)
 *   branchId                         ->  branchName, from the user's own branches
 *   (absent today)                   ->  priority / module from the type's entry
 *
 * Fields the backend may add later (priority, display, severity, referenceCode,
 * actorName, groupKey, data, module) pass straight through and win.
 */

const HAS_OFFSET = /(?:z|[+-]\d{2}:?\d{2})$/i;
const EPOCH = new Date(0).toISOString();

// "2026-11-10T14:30:00" (server wall clock, no offset) -> ISO instant.
export const toInstant = (value) => {
  if (!value) return null;
  const text = String(value).trim().replace(' ', 'T');
  const date = new Date(
    HAS_OFFSET.test(text) ? text : `${text}${SERVER_UTC_OFFSET}`
  );
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

const typeOf = (item) => {
  if (item?.type) return String(item.type);
  if (item?.areaName) return String(item.areaName);
  if (NOTIFICATION_AREA_NAMES[item?.area])
    return NOTIFICATION_AREA_NAMES[item.area];
  return item?.area === undefined || item?.area === null
    ? 'Unknown'
    : `Area${item.area}`;
};

export const adaptNotification = (item, { branchNameById } = {}) => {
  const { isRead, readAt, deliveredAt, ...rest } = item ?? {};
  const type = typeOf(item);
  const info = typeInfoOf(type);
  const createdAt = toInstant(rest.createdAt ?? deliveredAt);
  const read = isRead === true || Boolean(readAt);

  return {
    ...rest,
    type,
    module: rest.module ?? info?.module ?? 'system',
    priority: rest.priority ?? info?.priority ?? PRIORITY.NORMAL,
    severity: rest.severity ?? 'info',
    title: rest.title || 'New notification',
    message: rest.message ?? '',
    branchName: rest.branchName ?? branchNameById?.[rest.branchId] ?? null,
    createdAt,
    // Read with no usable timestamp still has to read as read.
    readAt: read ? (toInstant(readAt) ?? createdAt ?? EPOCH) : null
  };
};
