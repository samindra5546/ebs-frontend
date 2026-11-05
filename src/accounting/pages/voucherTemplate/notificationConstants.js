export const NOTIFICATION_TARGET_TYPE = {
  USER: 1,
  BRANCH: 2,
  GROUP: 3,
  ROLE: 4,
  ALL: 5
};

export const NOTIFICATION_CHANNEL_EMAIL = 1;

export const NOTIFICATION_FREQUENCY = {
  ONCE: 1,
  MONTHLY: 2,
  YEARLY: 3,
  DAILY: 4
};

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

const DAYS_IN_MONTH_ANY_YEAR = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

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

export const resolveFrequency = ({ frequency, onceDate, month }) => {
  const value = Number(frequency);
  if (Object.values(NOTIFICATION_FREQUENCY).includes(value)) {
    if (value === NOTIFICATION_FREQUENCY.ONCE && !onceDate) {
      return month
        ? NOTIFICATION_FREQUENCY.YEARLY
        : NOTIFICATION_FREQUENCY.MONTHLY;
    }
    return value;
  }
  if (onceDate) return NOTIFICATION_FREQUENCY.ONCE;
  if (month) return NOTIFICATION_FREQUENCY.YEARLY;
  return NOTIFICATION_FREQUENCY.MONTHLY;
};

export const formatSchedule = ({
  frequency,
  onceDate,
  month,
  dayOfMonth,
  timeOfDay
} = {}) => {
  const time = formatTimeOfDay(timeOfDay || DEFAULT_TIME_OF_DAY);
  const resolved = resolveFrequency({ frequency, onceDate, month });

  if (resolved === NOTIFICATION_FREQUENCY.ONCE) {
    const date = formatOnceDate(onceDate);
    return date ? `${date} · ${time}` : '';
  }
  if (resolved === NOTIFICATION_FREQUENCY.DAILY) return `Every day · ${time}`;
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
  });
};
