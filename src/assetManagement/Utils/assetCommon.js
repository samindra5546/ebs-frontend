export const firstDefined = (...values) =>
  values.find((value) => value !== undefined && value !== null && value !== '');

export const hasValue = (value) =>
  value !== null && value !== undefined && value !== '';

export const normalizeText = (value) =>
  String(value ?? '')
    .trim()
    .toLowerCase();

export const nameWithCode = (name, code) =>
  name && code ? `${name} (${code})` : name || code || '';

// Enum dropdowns arrive as { id | value, name | label | text }.
export const toEnumOptions = (items = []) =>
  (items ?? []).map((item) => ({
    ...item,
    value: firstDefined(item?.value, item?.id),
    name: firstDefined(item?.name, item?.label, item?.text) ?? ''
  }));

export const getEnumName = (options = [], value) =>
  options.find((option) => String(option?.value) === String(value))?.name ?? '';

export const findEnumValueByName = (options = [], keyword) =>
  options.find((option) => normalizeText(option?.name).includes(keyword))
    ?.value;

// Enum values are backend data, so match on the option NAME, never a number.
export const enumNameIncludes = (options = [], value, keyword) =>
  normalizeText(getEnumName(options, value)).includes(keyword);

export const toNumberOrNull = (value) => {
  if (value === '' || value === null || value === undefined) return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

export const toAmount = (value) => {
  const num = Number(value);
  return Number.isNaN(num) ? 0 : num;
};

// Rounded to the 2 decimals the amount inputs allow, so 0.1 + 0.2 never ships
// as 0.30000000000000004.
export const sumAmounts = (...values) =>
  Math.round(
    values.reduce((sum, value) => sum + (toNumberOrNull(value) ?? 0), 0) * 100
  ) / 100;

export const toIsoOrNull = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}T00:00:00.000Z`;
};

// Backend dates come back without a zone ("2026-09-28T08:58:55.297"); read the
// calendar day only so the picker never shifts it across midnight.
export const parseDateOnly = (value) => {
  if (!value) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return '';
  const [, year, month, day] = match;
  return new Date(Number(year), Number(month) - 1, Number(day));
};

export const TONE = {
  SUCCESS: { rgb: '31, 157, 99', text: '#1f9d63' },
  DANGER: { rgb: '224, 69, 82', text: '#e04552' },
  WARNING: { rgb: '194, 124, 14', text: '#c27c0e' },
  INFO: { rgb: '47, 125, 225', text: '#2f7de1' },
  NEUTRAL: { rgb: '130, 134, 144', text: '#828690' }
};

export const NEUTRAL_TONE = TONE.NEUTRAL;

// First keyword found in the status name wins, so order matters.
export const STATUS_NAME_TONES = [
  ['complet', TONE.SUCCESS],
  ['approv', TONE.SUCCESS],
  ['cancel', TONE.DANGER],
  ['reject', TONE.DANGER],
  ['hold', TONE.NEUTRAL],
  ['close', TONE.NEUTRAL],
  ['progress', TONE.WARNING],
  ['pending', TONE.WARNING],
  ['open', TONE.INFO],
  ['draft', TONE.INFO]
];

export const toneByName = (name, rules = STATUS_NAME_TONES) =>
  rules.find(([keyword]) => normalizeText(name).includes(keyword))?.[1] ??
  NEUTRAL_TONE;

// JSON with object keys sorted at every level, so two filter payloads with the
// same content but a different key order compare equal.
export const stableStringify = (value) =>
  JSON.stringify(value, (_key, v) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(
          Object.entries(v).sort(([a], [b]) => a.localeCompare(b))
        )
      : v
  );
