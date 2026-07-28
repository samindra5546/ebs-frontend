export const isValidNumber = (value) =>
  value ? /^\d+$/.test(value) && !value.includes('e') : false;

export const allowOnlyNumber = (e) => {
  const isValidKey = /^[0-9.]$/.test(e.key);

  if (!isValidKey || e.key === 'e') {
    e.preventDefault();
  }
};

export const handleDecimalInputs = (e) => {
  let input = e.target.value;
  input = input
    .replace(/[^\d.]/g, '')
    .replace(/^(\d*\.)(.*)$/, (_, g1, g2) => `${g1}${g2.replace(/\./g, '')}`);
  const parts = input.split('.');
  if (parts[0].length > 13) {
    parts[0] = parts[0].slice(0, 13);
  }
  if (parts[1] && parts[1].length > 5) {
    parts[1] = parts[1].slice(0, 5);
  }
  e.target.value = parts.join('.');
};

export function normalizeDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export const allowOnlyIntegerNumberWithPasting = (e) => {
  const isKeyboardEvent = e.type === 'keydown';
  const isPasteEvent = e.type === 'paste';

  let nextValue = e.target.value;

  if (isKeyboardEvent) {
    const allowedKeys = [
      'Backspace',
      'ArrowLeft',
      'ArrowRight',
      'Tab',
      'Delete'
    ];
    if (allowedKeys.includes(e.key)) return;

    // Handle Ctrl+V / Cmd+V explicitly
    const isPasteCombo =
      (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v';

    if (isPasteCombo) {
      return;
    }

    if (!/^[0-9]$/.test(e.key)) {
      e.preventDefault();
      return;
    }

    const { selectionStart, selectionEnd } = e.target;
    nextValue =
      nextValue.slice(0, selectionStart) +
      e.key +
      nextValue.slice(selectionEnd);
  }

  if (isPasteEvent) {
    const paste = e.clipboardData.getData('text');
    if (!/^\d+$/.test(paste)) {
      e.preventDefault();
      return;
    }

    const { selectionStart, selectionEnd } = e.target;
    nextValue =
      nextValue.slice(0, selectionStart) +
      paste +
      nextValue.slice(selectionEnd);
  }

  const isValid = /^\d*$/.test(nextValue);
  if (!isValid) {
    e.preventDefault();
  }
};

export const allowOnlyIntegerNumber = (e) => {
  const allowedKeys = [
    'Backspace',
    'ArrowLeft',
    'ArrowRight',
    'Tab',
    'Delete',
    'Home',
    'End'
  ];
  if (allowedKeys.includes(e.key) || e.ctrlKey || e.metaKey) return;
  if (!/^[0-9]$/.test(e.key)) {
    e.preventDefault();
  }
};

export const allowOnlyPhoneNumber = (e) => {
  const isValidKey = /^[0-9+]$/.test(e.key);

  if (!isValidKey || e.key === 'e') {
    e.preventDefault();
  }
};

export const allowOnlyFaxNumber = (e) => {
  const isValidKey = /^[0-9+()\-\s]$/.test(e.key);

  if (!isValidKey) {
    e.preventDefault();
  }
};

// filtering column value
export const searchValueInColumn = (obj, key, value) => {
  if (obj[key] !== null && obj[key] !== undefined && key === 'accStatus') {
    if (obj[key].toString() === value) {
      return true;
    }
  }
  if (obj[key] !== null && obj[key] !== undefined && key === 'isReconGL') {
    if (obj[key].toString() === value) {
      return true;
    }
  }

  if (
    obj[key] &&
    obj[key].toString().toLowerCase().includes(value.toLowerCase())
  ) {
    return true;
  }

  for (const prop in obj) {
    if (typeof obj[prop] === 'object' && obj[prop] !== null) {
      if (searchValueInColumn(obj[prop], key, value)) {
        return true;
      }
    } else if (Array.isArray(obj[prop])) {
      for (const item of obj[prop]) {
        if (searchValueInColumn(item, key, value)) {
          return true;
        }
      }
    }
  }
  return false;
};

export function isEmptyObject(obj) {
  return Object.keys(obj || {}).length === 0;
}

export function onChangeSelectInput({
  obj = {},
  name = '',
  value = '',
  setValue = () => {}
}) {
  if (isEmptyObject(obj)) {
    setValue(name, '', { shouldDirty: true });
  } else {
    setValue(name, value, { shouldDirty: true });
  }
}

export function getFormattedFileName(fileName) {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');

  return `${fileName} ${year}-${month}-${day} ${hours}_${minutes}`;
}

/**
 * Strips keys whose value is null/undefined/empty-string, or an empty array.
 * A non-empty array is kept as-is (not flattened) - callers that need each
 * array element as its own query param (e.g. buildQueryString) handle that
 * themselves.
 * @param {object} payload
 * @returns {object} a new object; the input is not mutated
 */
export const withoutEmptyValues = (payload) =>
  Object.fromEntries(
    Object.entries(payload ?? {}).filter(([, value]) => {
      if (Array.isArray(value)) return value.length > 0;
      return value !== null && value !== undefined && value !== '';
    })
  );

// object to query string
export const buildQueryString = (params) => {
  const queryString = Object.entries(withoutEmptyValues(params))
    .flatMap(([key, value]) => {
      // Handle array values
      if (Array.isArray(value)) {
        return value.map(
          (v) => `${encodeURIComponent(key)}=${encodeURIComponent(v)}`
        );
      }
      // Handle scalar values
      return `${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
    })
    .join('&');
  return queryString;
};
