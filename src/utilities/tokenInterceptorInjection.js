// --- third-party packages ---
import axios from 'axios';

// --- local ---
import {
  clearLocalStorage,
  getAccessToken,
  getActiveBranch
} from './localStorage';
import { isSessionRejected, refreshAccessToken } from './session';

//#region Refreshing process and unauthorized request queue
// Requests that get a 401 while a refresh is running wait here, so a burst of
// 401s makes one RefreshToken call.
let isRefreshingToken = false;
let requestQueue = [];

const addRequestToQueue = (callback) => {
  requestQueue.push(callback);
};

const processRequestQueue = (accessToken) => {
  while (requestQueue.length) {
    const currentRequest = requestQueue.shift();
    currentRequest(accessToken);
  }
};

//#endregion

const tokenInterceptorInjection = (axiosInstance) => {
  axiosInstance.interceptors.request.use((config) => {
    const accessToken = getAccessToken();
    if (!config.headers.Authorization && accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;

      const branch = getActiveBranch();
      if (branch?.branchId) {
        config.headers['X-Branch-Id'] = branch?.branchId;
      }

      if (window?.location?.pathname) {
        const pathnameParts = window.location.pathname
          ?.split('/')
          ?.filter(Boolean);
        const activeMenuPath = pathnameParts[0] ?? '';
        config.headers['X-Active-Route'] = activeMenuPath;
      }
    }

    return config;
  });

  axiosInstance.interceptors.response.use(undefined, (error) => {
    const originalRequest = error?.config;
    const storedToken = getAccessToken();

    // No stored token (e.g. /login): no refresh, or a failed one reloads in a loop.
    if (
      error?.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !!storedToken
    ) {
      originalRequest._retry = true;

      // Another request or tab already refreshed: retry with the stored token.
      const sentAuthorization = originalRequest.headers?.Authorization;
      if (
        !isRefreshingToken &&
        sentAuthorization &&
        sentAuthorization !== `Bearer ${storedToken}`
      ) {
        originalRequest.headers.Authorization = `Bearer ${storedToken}`;
        return axios(originalRequest);
      }

      // Token refresh process
      if (!isRefreshingToken) {
        isRefreshingToken = true;
        refreshAccessToken()
          .then((accessToken) => {
            processRequestQueue(accessToken);
          })
          .catch((refreshError) => {
            processRequestQueue(false);
            // Back to /login only when Auth refused the session, not when it
            // could not be reached.
            if (isSessionRejected(refreshError)) {
              clearLocalStorage();
              window.location.reload();
            }
          })
          .finally(() => {
            isRefreshingToken = false;
          });
      }

      // Add request to queue
      return new Promise((resolve, reject) => {
        addRequestToQueue((accessToken) => {
          if (accessToken) {
            originalRequest.headers['Authorization'] = `Bearer ${accessToken}`;
            resolve(axios(originalRequest));
            return;
          }
          reject(error);
        });
      });
    }

    return Promise.reject(error);
  });
};

export default tokenInterceptorInjection;

