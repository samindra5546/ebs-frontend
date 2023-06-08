// Get access token from localstorage
const getAccessToken = () => {
  const state = JSON.parse(localStorage.getItem("__tkn__sts") ?? "{}");
  return state["__a__t"];
};

// Set access token to localstorage
const setAccessToken = (__a__t) => {
  if (__a__t) {
    const state = JSON.parse(localStorage.getItem("__tkn__sts") ?? "{}");
    const newState = { ...state, __a__t };

    // mutate local storage state
    localStorage.setItem("__tkn__sts", JSON.stringify(newState));
  }
};

// Get refresh token from localstorage
const getRefreshToken = () => {
  const state = JSON.parse(localStorage.getItem("__tkn__sts") ?? "{}");
  return state["__r__t"];
};

// Set access token to localstorage
const setRefreshToken = (__r__t) => {
  if (__r__t) {
    const state = JSON.parse(localStorage.getItem("__tkn__sts") ?? "{}");
    const newState = { ...state, __r__t };

    // mutate local storage state
    localStorage.setItem("__tkn__sts", JSON.stringify(newState));
  }
};

// Remove access token and refresh token from localstorage
const removeTokens = () => {
  localStorage.setItem("__tkn__sts", JSON.stringify({}));
};

// Get state value from localstorage
const setStartedState = (state_value) => {
  if (state_value) {
    const state = JSON.parse(localStorage.getItem("getStart") ?? "{}");
    const newState = { ...state, state_value };
    // mutate local storage state
    localStorage.setItem("getStart", JSON.stringify(newState));
  }
};

// Get state value from localstorage
const getStartedState = () => {
  const state = JSON.parse(localStorage.getItem("getStart") ?? "{}");
  return state;
};

// Remove access token and refresh token from localstorage
const removeStartedState = () => {
  localStorage.setItem("getStart", JSON.stringify({}));
};

// Get module id to localstorage
const getLocalModuleId = () => {
  const state = JSON.parse(localStorage.getItem("__menu__sts") ?? "{}");
  return state["__mod"];
};

// Set module id to localstorage
const setLocalModuleId = (__mod) => {
  if (__mod) {
    const state = JSON.parse(localStorage.getItem("__menu__sts") ?? "{}");
    const newState = { ...state, __mod };

    // mutate local storage state
    localStorage.setItem("__menu__sts", JSON.stringify(newState));
  }
};

// Get service id to localstorage
const getLocalServiceId = () => {
  const state = JSON.parse(localStorage.getItem("__menu__sts") ?? "{}");
  return state["__srvc"];
};

// Set service id to localstorage
const setLocalServiceId = (__srvc) => {
  if (__srvc) {
    const state = JSON.parse(localStorage.getItem("__menu__sts") ?? "{}");
    const newState = { ...state, __srvc };

    // mutate local storage state
    localStorage.setItem("__menu__sts", JSON.stringify(newState));
  }
};

// Remove module and service from localstorage
const removeModSrvcState = () => {
  localStorage.setItem("__menu__sts", JSON.stringify({}));
};

export {
  getAccessToken,
  setAccessToken,
  getRefreshToken,
  setRefreshToken,
  removeTokens,
  setStartedState,
  getStartedState,
  removeStartedState,
  setLocalModuleId,
  getLocalModuleId,
  setLocalServiceId,
  getLocalServiceId,
  removeModSrvcState,
};
