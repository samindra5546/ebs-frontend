export const NOTIFICATION_TARGET_TYPE = {
  USER: 1,
  ALL: 2,
  GROUP: 3,
  ROLE: 4,
  BRANCH: 5
};

const { USER, ALL, GROUP, ROLE, BRANCH } = NOTIFICATION_TARGET_TYPE;

export const TARGET_TYPE_LABEL = {
  [ALL]: 'All',
  [BRANCH]: 'Branch',
  [ROLE]: 'Role',
  [USER]: 'Users',
  [GROUP]: 'Notification group'
};

const ALLOWED_COMBINATIONS = [
  { types: [ALL] },
  { types: [BRANCH], multiBranch: true },
  { types: [ROLE] },
  { types: [USER] },
  { types: [GROUP] },
  { types: [BRANCH, ROLE], multiBranch: true },
  { types: [BRANCH, USER], multiBranch: true },
  { types: [ROLE, USER] }
];

const availableCombinations = (isMultiBranch) =>
  ALLOWED_COMBINATIONS.filter((rule) => isMultiBranch || !rule.multiBranch);

export const isAllowedCombination = (types, isMultiBranch) => {
  const selected = new Set(types);
  if (selected.size === 0) return true;
  return availableCombinations(isMultiBranch).some(
    (rule) =>
      rule.types.length === selected.size &&
      rule.types.every((type) => selected.has(type))
  );
};

export const disabledTargetTypes = (types, isMultiBranch) => {
  const selected = new Set(types);
  const reachable = availableCombinations(isMultiBranch).filter((rule) =>
    [...selected].every((type) => rule.types.includes(type))
  );
  return Object.values(NOTIFICATION_TARGET_TYPE).filter(
    (type) =>
      !selected.has(type) &&
      !reachable.some((rule) => rule.types.includes(type))
  );
};

export const describeCombination = (types) =>
  types.map((type) => TARGET_TYPE_LABEL[type]).join(' + ');

export const NOTIFICATION_CHANNEL_EMAIL = 1;

export const NOTIFICATION_FREQUENCY = {
  MONTHLY: 1,
  DAILY: 2,
  ONCE: 4,
  YEARLY: 5
};

export const NOTIFICATION_CHANNEL = {
  EMAIL: 1,
  SYSTEM: 2,
  ALL: 3
};

const CHANNEL_BY_CODE = {
  all: NOTIFICATION_CHANNEL.ALL,
  email: NOTIFICATION_CHANNEL.EMAIL,
  system: NOTIFICATION_CHANNEL.SYSTEM
};

export const NOTIFICATION_CHANNEL_OPTIONS = [
  { id: NOTIFICATION_CHANNEL.ALL, name: 'All' },
  { id: NOTIFICATION_CHANNEL.EMAIL, name: 'Email' },
  { id: NOTIFICATION_CHANNEL.SYSTEM, name: 'System' }
];

export const toChannelOptions = (items) => {
  const options = (items ?? [])
    .map((item) => ({
      id: CHANNEL_BY_CODE[
        String(item?.code ?? item?.name ?? '')
          .trim()
          .toLowerCase()
      ],
      name: item?.name ?? item?.code
    }))
    .filter((option) => option.id && option.name);
  return options.length > 0 ? options : NOTIFICATION_CHANNEL_OPTIONS;
};

export const channelsToOptions = (
  channels,
  options = NOTIFICATION_CHANNEL_OPTIONS
) => {
  const flags = Number(channels);
  const exact = options.find((option) => option.id === flags);
  if (exact) return [exact];
  return options.filter(
    (option) =>
      option.id !== NOTIFICATION_CHANNEL.ALL &&
      (flags & option.id) === option.id
  );
};

export const optionsToChannels = (options) =>
  (options ?? []).reduce((flags, option) => flags | Number(option?.id), 0);

// SaveNotification's `priority` (swagger: NotificationPriority 1-3). The
// options come from CommonDropdown/GetDropdownForNotificationPriorities; this
// list is only the fallback while it loads or if it fails.
export const NOTIFICATION_PRIORITY = {
  LOW: 1,
  NORMAL: 2,
  HIGH: 3
};

// What the backend already sends for a template reminder saved without one.
export const DEFAULT_NOTIFICATION_PRIORITY = NOTIFICATION_PRIORITY.NORMAL;

export const NOTIFICATION_PRIORITY_OPTIONS = [
  { id: NOTIFICATION_PRIORITY.LOW, name: 'Low' },
  { id: NOTIFICATION_PRIORITY.NORMAL, name: 'Normal' },
  { id: NOTIFICATION_PRIORITY.HIGH, name: 'High' }
];

const PRIORITY_BY_NAME = {
  low: NOTIFICATION_PRIORITY.LOW,
  normal: NOTIFICATION_PRIORITY.NORMAL,
  medium: NOTIFICATION_PRIORITY.NORMAL,
  high: NOTIFICATION_PRIORITY.HIGH
};

const PRIORITY_VALUES = Object.values(NOTIFICATION_PRIORITY);

// A number 1-3 is taken as the enum value; otherwise a name ("High", any
// case). Anything else is null.
export const toPriorityId = (value) => {
  if (value === undefined || value === null || String(value).trim() === '')
    return null;
  const number = Number(value);
  if (PRIORITY_VALUES.includes(number)) return number;
  return PRIORITY_BY_NAME[String(value).trim().toLowerCase()] ?? null;
};

// The dropdown's own id wins; its code or name is the fallback, in case the
// ids turn out not to be the enum numbers.
export const toPriorityOptions = (items) => {
  const options = (items ?? [])
    .map((item) => ({
      id:
        toPriorityId(item?.id) ??
        toPriorityId(item?.code) ??
        toPriorityId(item?.name),
      name: item?.name ?? item?.code
    }))
    .filter((option) => option.id && option.name);
  return options.length > 0 ? options : NOTIFICATION_PRIORITY_OPTIONS;
};

export const MAX_MONTHLY_DAY = 28;

export const DEFAULT_TIME_OF_DAY = '12:00';

export const MONTH_OPTIONS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
].map((name, index) => ({ id: index + 1, name }));

const DAYS_IN_MONTH_ANY_YEAR = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export const maxDayOfMonth = (month) =>
  DAYS_IN_MONTH_ANY_YEAR[Number(month) - 1] ?? 31;

export const NOTIFICATION_STATUS = {
  1: { label: 'Pending', tone: 'secondary' },
  2: { label: 'Processing', tone: 'info' },
  3: { label: 'Sent', tone: 'success' },
  4: { label: 'Partially sent', tone: 'warning' },
  5: { label: 'Failed', tone: 'danger' },
  6: { label: 'Skipped', tone: 'secondary' }
};

export const NOTIFICATION_STATUS_CODE = {
  PARTIALLY_SENT: 4,
  FAILED: 5
};

export const REMINDER_FILTER_OPTIONS = [
  { name: 'On', code: true },
  { name: 'Off', code: false }
];

const ordinal = (n) => {
  const rem100 = n % 100;
  if (rem100 >= 11 && rem100 <= 13) return `${n}th`;
  const suffix = { 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] ?? 'th';
  return `${n}${suffix}`;
};

export const formatTimeOfDay = (time) => {
  const [h, m] = String(time ?? '')
    .split(':')
    .map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return '';
  const period = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, '0')} ${period}`;
};

const monthName = (month) =>
  MONTH_OPTIONS.find((option) => option.id === Number(month))?.name ?? '';

const formatOnceDate = (value) => {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

export const resolveFrequency = ({
  frequency,
  repeat,
  date,
  onceDate,
  month,
  day,
  dayOfMonth
}) => {
  const onceOn = date ?? onceDate;
  const repeatDay = day ?? dayOfMonth;
  const value = Number(frequency);
  if (Object.values(NOTIFICATION_FREQUENCY).includes(value)) {
    if (value === NOTIFICATION_FREQUENCY.ONCE && !onceOn) {
      return month
        ? NOTIFICATION_FREQUENCY.YEARLY
        : NOTIFICATION_FREQUENCY.MONTHLY;
    }
    return value;
  }
  if (repeat === false || onceOn) return NOTIFICATION_FREQUENCY.ONCE;
  if (month) return NOTIFICATION_FREQUENCY.YEARLY;
  if (repeat === true && !repeatDay) return NOTIFICATION_FREQUENCY.DAILY;
  return NOTIFICATION_FREQUENCY.MONTHLY;
};

export const formatSchedule = (schedule = {}) => {
  const onceOn = schedule.date ?? schedule.onceDate;
  const dayOfMonth = schedule.day ?? schedule.dayOfMonth;
  const time = formatTimeOfDay(
    schedule.time || schedule.timeOfDay || DEFAULT_TIME_OF_DAY
  );
  const { month } = schedule;
  const resolved = resolveFrequency(schedule);

  if (resolved === NOTIFICATION_FREQUENCY.ONCE) {
    const date = formatOnceDate(onceOn);
    return date ? `${date} · ${time}` : '';
  }
  if (resolved === NOTIFICATION_FREQUENCY.DAILY) return `Daily · ${time}`;
  if (!dayOfMonth) return '';
  if (resolved === NOTIFICATION_FREQUENCY.YEARLY) {
    return `Every ${Number(dayOfMonth)} ${monthName(month)} · ${time}`;
  }
  return `${ordinal(Number(dayOfMonth))} of every month · ${time}`;
};

export const formatDateTime = (value) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }).replace(/\b(am|pm)\b/i, (period) => period.toUpperCase());
};
