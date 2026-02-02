import axios from 'axios';
import encryptedSecurityAPI from '../security/helpers/encryptedSecurityAPI';
import {
  clearLocalStorage,
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  setRefreshToken
} from './localStorage';
import { branchStore } from '../accounting/context/branchStore';

//#region Refreshing process and unauthorized request queue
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
      if (branchStore.branchId) {
       //  config.headers = config.headers || {};
        config.headers['x-branch-id'] = branchStore.branchId;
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
    const refreshToken = getRefreshToken();

    if (
      error?.response?.status === 401 &&
      !originalRequest?._retry &&
      !!refreshToken
    ) {
      originalRequest._retry = true;

      // Token refresh process
      if (!isRefreshingToken) {
        isRefreshingToken = true;
        encryptedSecurityAPI
          .post(`/api/Login/RefreshToken`, {
            refreshToken
          })
          .then(({ data = {} } = {}) => {
            setAccessToken(data?.data?.jwtToken);
            setRefreshToken(data?.data?.refreshToken);
            processRequestQueue(data?.data?.jwtToken);
          })
          .catch(() => {
            clearLocalStorage();
            processRequestQueue(false);
            window.location.reload();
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
          }
          reject(originalRequest);
        });
      });
    }

    return Promise.reject(error);
  });
};

export default tokenInterceptorInjection;
