// Get access token from localstorage
export const getAccessToken = () => {
  const state = JSON.parse(localStorage.getItem("__tkn__sts") ?? "{}");
  return state["__a__t"];
};

// Set access token to localstorage
export const setAccessToken = (__a__t) => {
  if (__a__t) {
    const state = JSON.parse(localStorage.getItem("__tkn__sts") ?? "{}");
    const newState = { ...state, __a__t };

    // mutate local storage state
    localStorage.setItem("__tkn__sts", JSON.stringify(newState));
  }
};

// Get access token from localstorage
export const getB2CAccessToken = () => {
  const state = JSON.parse(localStorage.getItem("__tkn__sts") ?? "{}");
  return state["__a__t__b2c"];
};

// Set access token to localstorage
export const setB2CAccessToken = (__a__t__b2c) => {
  if (__a__t__b2c) {
    const state = JSON.parse(localStorage.getItem("__tkn__sts") ?? "{}");
    const newState = { ...state, __a__t__b2c };

    // mutate local storage state
    localStorage.setItem("__tkn__sts", JSON.stringify(newState));
  }
};

// Get refresh token from localstorage
export const getRefreshToken = () => {
  const state = JSON.parse(localStorage.getItem("__tkn__sts") ?? "{}");
  return state["__r__t"];
};

// Set access token to localstorage
export const setRefreshToken = (__r__t) => {
  if (__r__t) {
    const state = JSON.parse(localStorage.getItem("__tkn__sts") ?? "{}");
    const newState = { ...state, __r__t };

    // mutate local storage state
    localStorage.setItem("__tkn__sts", JSON.stringify(newState));
  }
};

// Remove access token and refresh token from localstorage
export const removeTokens = () => {
  localStorage.setItem("__tkn__sts", JSON.stringify({}));
};

// Get state value from localstorage
export const setStartedState = (state_value) => {
  if (state_value) {
    const state = JSON.parse(localStorage.getItem("getStart") ?? "{}");
    const newState = { ...state, state_value };
    // mutate local storage state
    localStorage.setItem("getStart", JSON.stringify(newState));
  }
};

// Get state value from localstorage
export const getStartedState = () => {
  const state = JSON.parse(localStorage.getItem("getStart") ?? "{}");
  return state;
};

// Remove access token and refresh token from localstorage
export const removeStartedState = () => {
  localStorage.setItem("getStart", JSON.stringify({}));
};

// Get module id to localstorage
export const getLocalModuleId = () => {
  const state = JSON.parse(localStorage.getItem("__menu__sts") ?? "{}");
  return state["__mod"];
};

// Set module id to localstorage
export const setLocalModuleId = (__mod) => {
  if (__mod) {
    const state = JSON.parse(localStorage.getItem("__menu__sts") ?? "{}");
    const newState = { ...state, __mod };

    // mutate local storage state
    localStorage.setItem("__menu__sts", JSON.stringify(newState));
  }
};

// Get service id to localstorage
export const getLocalServiceId = () => {
  const state = JSON.parse(localStorage.getItem("__menu__sts") ?? "{}");
  return state["__srvc"];
};

// Set service id to localstorage
export const setLocalServiceId = (__srvc) => {
  if (__srvc) {
    const state = JSON.parse(localStorage.getItem("__menu__sts") ?? "{}");
    const newState = { ...state, __srvc };

    // mutate local storage state
    localStorage.setItem("__menu__sts", JSON.stringify(newState));
  }
};

// Get active menu to localstorage
export const getLocalActiveMenu = () => {
  const state = JSON.parse(localStorage.getItem("__menu__sts") ?? "{}");
  return state["__actv"];
};

// Set active menu to localstorage
export const setLocalActiveMenu = (__actv) => {
  if (__actv) {
    const state = JSON.parse(localStorage.getItem("__menu__sts") ?? "{}");
    const newState = { ...state, __actv };

    // mutate local storage state
    localStorage.setItem("__menu__sts", JSON.stringify(newState));
  }
};

// Get active menu to localstorage
export const getLocalActiveSubMenu = () => {
  const state = JSON.parse(localStorage.getItem("__menu__sts") ?? "{}");
  return state["__actv_sub"];
};

// Set active menu to localstorage
export const setLocalActiveSubMenu = (__actv_sub) => {
  if (__actv_sub) {
    const state = JSON.parse(localStorage.getItem("__menu__sts") ?? "{}");
    const newState = { ...state, __actv_sub };

    // mutate local storage state
    localStorage.setItem("__menu__sts", JSON.stringify(newState));
  }
};

// Remove module and service from localstorage
export const removeModSrvcState = () => {
  localStorage.setItem("__menu__sts", JSON.stringify({}));
};
