import { decryptData, encryptData } from './encryptionUtils';

const ACCESS_TOKEN_STORAGE_KEY = '___TX21nat__ef3wqt43';
const REFRESH_TOKEN_STORAGE_KEY = '___TX21nrt__re43wqhbt';
const MODULE_STORAGE_KEY = '___MS98qmd__dsrhg3q44h';
const SUBMODULE_STORAGE_KEY = '___MS98qsmd__dsfb5w4g5';
const ACTIVE_MENU_STORAGE_KEY = '___MS98qam__dtr3qgq43';
const LAST_FCM_TOKEN_SYNC_DATE = '___FM57hty__sy49fuj30';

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

//#region Refresh Token crypto storage
export const getRefreshToken = () => {
  return decryptData(localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY)) || '';
};

export const setRefreshToken = (__r__t) => {
  if (__r__t) {
    localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, encryptData(__r__t));
  }
};
//#endregion

//#region Module ID storage
export const getLocalModuleId = () => {
  return decryptData(localStorage.getItem(MODULE_STORAGE_KEY)) || '';
};

export const setLocalModuleId = (__mod) => {
  if (__mod) {
    localStorage.setItem(MODULE_STORAGE_KEY, encryptData(__mod));
  }
};
//#endregion

//#region Submodule ID storage
export const getLocalSubmoduleId = () => {
  return decryptData(localStorage.getItem(SUBMODULE_STORAGE_KEY)) || '';
};

export const setLocalSubmoduleId = (__srvc) => {
  if (__srvc) {
    localStorage.setItem(SUBMODULE_STORAGE_KEY, encryptData(__srvc));
  }
};
//#endregion

//#region Active menu storage
export const getLocalActiveMenu = () => {
  return decryptData(localStorage.getItem(ACTIVE_MENU_STORAGE_KEY)) || '';
};

export const setLocalActiveMenu = (__actv) => {
  if (__actv) {
    localStorage.setItem(ACTIVE_MENU_STORAGE_KEY, encryptData(__actv));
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

//#region Storage clear
export const clearLocalStorage = () => {
  localStorage.clear();
};
//#endregion
