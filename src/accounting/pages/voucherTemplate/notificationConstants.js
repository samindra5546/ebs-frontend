export const NOTIFICATION_TARGET_TYPE = {
  USER: 1,
  ALL_USERS: 2,
  GROUP: 3,
  ROLE: 4
};

export const NOTIFICATION_CHANNEL_EMAIL = 1;
export const NOTIFICATION_FREQUENCY_MONTHLY = 1;
export const DEFAULT_TIME_OF_DAY = '09:00';

export const NOTIFICATION_STATUS = {
  1: { label: 'Pending', tone: 'secondary' },
  2: { label: 'Processing', tone: 'info' },
  3: { label: 'Sent', tone: 'success' },
  4: { label: 'Partially sent', tone: 'warning' },
  5: { label: 'Failed', tone: 'danger' },
  6: { label: 'Skipped', tone: 'secondary' }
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

export const formatSchedule = (dayOfMonth, timeOfDay) => {
  if (!dayOfMonth) return '';
  const time = formatTimeOfDay(timeOfDay || DEFAULT_TIME_OF_DAY);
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
