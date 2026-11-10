// --- local ---
import { PRIORITY, SERVER_UTC_OFFSET } from './notificationConfig';
import { NOTIFICATION_AREA_NAMES, typeInfoOf } from './notificationTypes';

/**
 * The ONE place that knows the backend's wire shape (docs/notification_hub.md,
 * `NotificationInboxItemDto`, used by both the hub push and GetMyNotifications;
 * the fields for every module are specified in
 * docs/notification-payload-spec.md). Everything else in this folder works on
 * the shape returned here, so a backend change is a change to this file only.
 *
 *   backend                          ->  frontend
 *   id (inbox row id, MarkAsRead)    ->  id
 *   areaName / area: 9               ->  type: 'AccountingTemplateReminder'
 *   deliveredAt                      ->  createdAt (ISO instant)
 *   isRead + readAt                  ->  readAt (null = unread)
 *   branchId                         ->  branchName, from the user's own branches
 *   priority / display / severity    ->  'high' / ['toast','dialog'] / 'warning'
 *   (absent)                         ->  priority / module from the type's entry
 *
 * .NET writes enums as numbers unless JsonStringEnumConverter is on, so every
 * enum field is accepted either way: `priority: 3` or `"High"`, `display: 3`
 * or `"Toast, Dialog"` or `["toast", "dialog"]`, `area: 9` or
 * `"AccountingTemplateReminder"`.
 */

const HAS_OFFSET = /(?:z|[+-]\d{2}:?\d{2})$/i;
const EPOCH = new Date(0).toISOString();

// Numbers as in the spec's NotificationPriority / NotificationSeverity enums.
const PRIORITY_BY_NUMBER = {
  1: PRIORITY.LOW,
  2: PRIORITY.NORMAL,
  3: PRIORITY.HIGH
};
const SEVERITY_BY_NUMBER = {
  1: 'info',
  2: 'success',
  3: 'warning',
  4: 'error'
};
// NotificationDisplay is a flags enum; 0 = bell only.
const DISPLAY_FLAGS = { toast: 1, dialog: 2 };

const isBlank = (value) =>
  value === undefined || value === null || String(value).trim() === '';

const isIntegerLike = (value) =>
  !isBlank(value) && Number.isInteger(Number(value));

// "2026-11-10T15:00:02.0374866Z" or "2026-11-10T14:30:00" (no offset, read as
// server time) -> ISO instant.
export const toInstant = (value) => {
  if (!value) return null;
  const text = String(value).trim().replace(' ', 'T');
  const date = new Date(
    HAS_OFFSET.test(text) ? text : `${text}${SERVER_UTC_OFFSET}`
  );
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

// A number via the table, or a known name in any case; anything else is
// treated as not sent, so the type's default applies.
const toEnumName = (value, byNumber) => {
  if (isBlank(value)) return undefined;
  if (isIntegerLike(value)) return byNumber[Number(value)];
  const name = String(value).trim().toLowerCase();
  return Object.values(byNumber).includes(name) ? name : undefined;
};

// undefined = not sent (the priority decides); [] = bell only.
const toDisplay = (value) => {
  if (value === undefined || value === null) return undefined;
  if (isIntegerLike(value)) {
    const flags = Number(value);
    return Object.keys(DISPLAY_FLAGS).filter(
      (name) => (flags & DISPLAY_FLAGS[name]) === DISPLAY_FLAGS[name]
    );
  }
  const names = Array.isArray(value) ? value : String(value).split(',');
  return names
    .map((name) => String(name).trim().toLowerCase())
    .filter((name) => name in DISPLAY_FLAGS);
};

// The registry is keyed by the C# enum name; a camelCase serializer sends
// "accountingTemplateReminder".
const toPascalCase = (name) => name.charAt(0).toUpperCase() + name.slice(1);

const typeOf = (item) => {
  const named = [item?.type, item?.areaName].find((value) => !isBlank(value));
  if (named) return toPascalCase(String(named).trim());
  if (isBlank(item?.area)) return 'Unknown';
  if (!isIntegerLike(item.area)) return toPascalCase(String(item.area).trim());
  return NOTIFICATION_AREA_NAMES[Number(item.area)] ?? `Area${item.area}`;
};

const toData = (value) => {
  if (value && typeof value === 'object') return value;
  if (typeof value !== 'string' || isBlank(value)) return undefined;
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === 'object' ? parsed : undefined;
  } catch {
    return undefined;
  }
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
    module: isBlank(rest.module)
      ? (info?.module ?? 'system')
      : String(rest.module).trim().toLowerCase(),
    priority:
      toEnumName(rest.priority, PRIORITY_BY_NUMBER) ??
      info?.priority ??
      PRIORITY.NORMAL,
    display: toDisplay(rest.display),
    severity: toEnumName(rest.severity, SEVERITY_BY_NUMBER) ?? 'info',
    data: toData(rest.data),
    title: rest.title || 'New notification',
    message: rest.message ?? '',
    branchName: rest.branchName ?? branchNameById?.[rest.branchId] ?? null,
    createdAt,
    // Read with no usable timestamp still has to read as read.
    readAt: read ? (toInstant(readAt) ?? createdAt ?? EPOCH) : null
  };
};
