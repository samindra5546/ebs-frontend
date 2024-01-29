import { decryptData, encryptData } from './encryptionUtils';

const TOKEN_STORAGE_KEY = '___TX21n';
const MENU_STORAGE_KEY = '___MS98q';

// Get access token from localstorage
export const getAccessToken = () => {
  const state = decryptData(localStorage.getItem(TOKEN_STORAGE_KEY)) || {};
  return state['__a__t'];
};

// Set access token to localstorage
export const setAccessToken = (__a__t) => {
  if (__a__t) {
    const state = decryptData(localStorage.getItem(TOKEN_STORAGE_KEY)) || {};
    const newState = { ...state, __a__t };

    // mutate local storage state
    localStorage.setItem(TOKEN_STORAGE_KEY, encryptData(newState));
  }
};

// Get refresh token from localstorage
export const getRefreshToken = () => {
  const state = decryptData(localStorage.getItem(TOKEN_STORAGE_KEY)) || {};
  return state['__r__t'];
};

// Set access token to localstorage
export const setRefreshToken = (__r__t) => {
  if (__r__t) {
    const state = decryptData(localStorage.getItem(TOKEN_STORAGE_KEY)) || {};
    const newState = { ...state, __r__t };

    // mutate local storage state
    localStorage.setItem(TOKEN_STORAGE_KEY, encryptData(newState));
  }
};

// Remove access token and refresh token from localstorage
export const removeTokens = () => {
  localStorage.setItem(TOKEN_STORAGE_KEY, '');
};

// Get module id to localstorage
export const getLocalModuleId = () => {
  const state = decryptData(localStorage.getItem(MENU_STORAGE_KEY)) || {};
  return state['__mod'];
};

// Set module id to localstorage
export const setLocalModuleId = (__mod) => {
  if (__mod) {
    const state = decryptData(localStorage.getItem(MENU_STORAGE_KEY)) || {};
    const newState = { ...state, __mod };

    // mutate local storage state
    localStorage.setItem(MENU_STORAGE_KEY, encryptData(newState));
  }
};

// Get service id to localstorage
export const getLocalServiceId = () => {
  const state = decryptData(localStorage.getItem(MENU_STORAGE_KEY)) || {};
  return state['__srvc'];
};

// Set service id to localstorage
export const setLocalServiceId = (__srvc) => {
  if (__srvc) {
    const state = decryptData(localStorage.getItem(MENU_STORAGE_KEY)) || {};
    const newState = { ...state, __srvc };

    // mutate local storage state
    localStorage.setItem(MENU_STORAGE_KEY, encryptData(newState));
  }
};

// Get active menu to localstorage
export const getLocalActiveMenu = () => {
  const state = decryptData(localStorage.getItem(MENU_STORAGE_KEY)) || {};
  return state['__actv'];
};

// Set active menu to localstorage
export const setLocalActiveMenu = (__actv) => {
  if (__actv) {
    const state = decryptData(localStorage.getItem(MENU_STORAGE_KEY)) || {};
    const newState = { ...state, __actv };

    // mutate local storage state
    localStorage.setItem(MENU_STORAGE_KEY, encryptData(newState));
  }
};

// Get active menu to localstorage
export const getLocalActiveSubMenu = () => {
  const state = decryptData(localStorage.getItem(MENU_STORAGE_KEY)) || {};
  return state['__actv_sub'];
};

// Set active menu to localstorage
export const setLocalActiveSubMenu = (__actv_sub) => {
  if (__actv_sub) {
    const state = decryptData(localStorage.getItem(MENU_STORAGE_KEY)) || {};
    const newState = { ...state, __actv_sub };

    // mutate local storage state
    localStorage.setItem(MENU_STORAGE_KEY, encryptData(newState));
  }
};

// Remove module and service from localstorage
export const removeModSrvcState = () => {
  localStorage.setItem(MENU_STORAGE_KEY, '');
};
