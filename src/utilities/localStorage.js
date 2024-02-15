import { decryptData, encryptData } from './encryptionUtils';

const ACCESS_TOKEN_STORAGE_KEY = '___TX21n__AT';
const REFRESH_TOKEN_STORAGE_KEY = '___TX21n__RT';
const MODULE_STORAGE_KEY = '___MS98q__Md';
const SUBMODULE_STORAGE_KEY = '___MS98q__Smd';
const ACTIVE_MENU_STORAGE_KEY = '___MS98q__Am';
const ACTIVE_SUB_MENU_STORAGE_KEY = '___MS98q__Asb';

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
  return (
    decryptData(localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY) || '') || ''
  );
};

export const setRefreshToken = (__r__t) => {
  if (__r__t) {
    localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, encryptData(__r__t));
  }
};
//#endregion

//#region Module ID storage
export const getLocalModuleId = () => {
  return localStorage.getItem(MODULE_STORAGE_KEY) || '';
};

export const setLocalModuleId = (__mod) => {
  if (__mod) {
    localStorage.setItem(MODULE_STORAGE_KEY, __mod);
  }
};
//#endregion

//#region Submodule ID storage
export const getLocalServiceId = () => {
  return localStorage.getItem(SUBMODULE_STORAGE_KEY) || '';
};

export const setLocalServiceId = (__srvc) => {
  if (__srvc) {
    localStorage.setItem(SUBMODULE_STORAGE_KEY, __srvc);
  }
};
//#endregion

//#region Active menu storage
export const getLocalActiveMenu = () => {
  return localStorage.getItem(ACTIVE_MENU_STORAGE_KEY) || '';
};

export const setLocalActiveMenu = (__actv) => {
  if (__actv) {
    localStorage.setItem(ACTIVE_MENU_STORAGE_KEY, __actv);
  }
};
//#endregion

//#region Active submenu storage
export const getLocalActiveSubMenu = () => {
  return localStorage.getItem(ACTIVE_SUB_MENU_STORAGE_KEY) || '';
};

export const setLocalActiveSubMenu = (__actv_sub) => {
  if (__actv_sub) {
    localStorage.setItem(ACTIVE_SUB_MENU_STORAGE_KEY, __actv_sub);
  }
};
//#endregion

//#region Storage clear
export const clearLocalStorage = () => {
  localStorage.clear();
};
//#endregion
