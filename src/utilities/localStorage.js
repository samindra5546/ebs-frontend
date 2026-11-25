// --- local ---
import { decryptData, encryptData } from './encryptionUtils';

const ACCESS_TOKEN_STORAGE_KEY = '___TX21nat__ef3wqt43';
const MODULE_STORAGE_KEY = '___MS98qmd__dsrhg3q44h';
const SUBMODULE_STORAGE_KEY = '___MS98qsmd__dsfb5w4g5';
const ACTIVE_MENU_STORAGE_KEY = '___MS98qam__dtr3qgq43';
const LAST_FCM_TOKEN_SYNC_DATE = '___FM57hty__sy49fuj30';
const PUBLIC_COMPANY_INFO_KEY = '___CI44pub__cmp7q2wz1';
const AMOUNT_SEPARATOR_KEY = '___AS31amt__sep5q8w3';
const PENDING_LOGOUT_KEY = '___LO62pnd__rv8q3w5k';
export const B_KEY = '___TX21nrt__re43wqhbt__iifd';

//#region Access Token storage
export const getAccessToken = () => {
  return localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY) || '';
};

export const setAccessToken = (__a__t) => {
  if (__a__t) {
    localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, __a__t);
  }
};
//#endregion

//#region Module ID storage
export const getLocalModuleId = () => {
  const sessionValue = sessionStorage.getItem(MODULE_STORAGE_KEY);
  if (sessionValue) {
    return decryptData(sessionValue) || '';
  }

  const localValue = localStorage.getItem(MODULE_STORAGE_KEY);
  return decryptData(localValue) || '';
};

export const setLocalModuleId = (__mod) => {
  if (__mod) {
    const encryptedData = encryptData(__mod);
    sessionStorage.setItem(MODULE_STORAGE_KEY, encryptedData);
    localStorage.setItem(MODULE_STORAGE_KEY, encryptedData);
  }
};
//#endregion

//#region Submodule ID storage
export const getLocalSubmoduleId = () => {
  const sessionValue = sessionStorage.getItem(SUBMODULE_STORAGE_KEY);
  if (sessionValue) {
    return decryptData(sessionValue) || '';
  }

  const localValue = localStorage.getItem(SUBMODULE_STORAGE_KEY);
  return decryptData(localValue) || '';
};

export const setLocalSubmoduleId = (__srvc) => {
  if (__srvc) {
    const encryptedData = encryptData(__srvc);
    sessionStorage.setItem(SUBMODULE_STORAGE_KEY, encryptedData);
    localStorage.setItem(SUBMODULE_STORAGE_KEY, encryptedData);
  }
};
//#endregion

//#region Active menu storage
export const getLocalActiveMenu = () => {
  const sessionValue = sessionStorage.getItem(ACTIVE_MENU_STORAGE_KEY);
  if (sessionValue) {
    return decryptData(sessionValue) || '';
  }

  const localValue = localStorage.getItem(ACTIVE_MENU_STORAGE_KEY);
  return decryptData(localValue) || '';
};

export const setLocalActiveMenu = (__actv) => {
  if (__actv) {
    const encryptedData = encryptData(__actv);
    sessionStorage.setItem(ACTIVE_MENU_STORAGE_KEY, encryptedData);
    localStorage.setItem(ACTIVE_MENU_STORAGE_KEY, encryptedData);
  }
};
//#endregion

//#region Last FCM token Sync
export const getLastFcmTokenSyncDate = () => {
  return decryptData(localStorage.getItem(LAST_FCM_TOKEN_SYNC_DATE)) || '';
};

export const setLastFcmTokenSyncDate = (__actv) => {
  if (__actv) {
    localStorage.setItem(LAST_FCM_TOKEN_SYNC_DATE, encryptData(__actv));
  }
};
//#endregion

//#region Active Branch
export const getActiveBranch = () => {
  return decryptData(localStorage.getItem(B_KEY));
};

export const setActiveBranch = (branch) => {
  return localStorage.setItem(B_KEY, encryptData(branch));
};
//#endregion

//#region Public company information (branding) storage
export const getPublicCompanyInfo = () => {
  const storedValue = localStorage.getItem(PUBLIC_COMPANY_INFO_KEY);
  const decrypted = decryptData(storedValue);
  return decrypted && typeof decrypted === 'object' ? decrypted : null;
};

export const setPublicCompanyInfo = (__cmp) => {
  if (__cmp) {
    localStorage.setItem(PUBLIC_COMPANY_INFO_KEY, encryptData(__cmp));
  }
};
//#endregion

//#region Amount separator storage
let cachedAmountSeparatorRaw;
let cachedAmountSeparator = null;

export const getAmountSeparator = () => {
  try {
    const raw = localStorage.getItem(AMOUNT_SEPARATOR_KEY);
    if (raw !== cachedAmountSeparatorRaw) {
      cachedAmountSeparatorRaw = raw;
      cachedAmountSeparator = raw ? JSON.parse(raw) : null;
    }
    return cachedAmountSeparator;
  } catch {
    return null;
  }
};

export const setAmountSeparator = (__sep) => {
  if (!__sep?.code) return;
  localStorage.setItem(
    AMOUNT_SEPARATOR_KEY,
    JSON.stringify({ code: __sep.code, name: __sep.name ?? '' })
  );
};
//#endregion

//#region Pending logout - a UserLogout that did not reach Auth
export const hasPendingLogout = () =>
  localStorage.getItem(PENDING_LOGOUT_KEY) === '1';

export const setPendingLogout = (isPending) => {
  if (isPending) localStorage.setItem(PENDING_LOGOUT_KEY, '1');
  else localStorage.removeItem(PENDING_LOGOUT_KEY);
};
//#endregion

//#region Storage clear
// Keeps the pending-logout flag: it records a session still open on the
// server, not app state.
export const clearLocalStorage = () => {
  const isLogoutPending = hasPendingLogout();
  localStorage.clear();
  setPendingLogout(isLogoutPending);
};
//#endregion
