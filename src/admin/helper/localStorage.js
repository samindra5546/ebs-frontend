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

export {
  getAccessToken,
  setAccessToken,
  getRefreshToken,
  setRefreshToken,
  removeTokens,
  setStartedState,
  getStartedState,
  removeStartedState,
};
