import {
    getAccessToken,
    getRefreshToken,
    setAccessToken,
} from "./localStorage";

import axios from "axios";
import { B2C_ADMIN_BASE_URL } from "./API";

const globalAxiosInstance = axios.create({ baseURL: B2C_ADMIN_BASE_URL });
export const basicAxiosInstance = axios.create({ baseURL: B2C_ADMIN_BASE_URL });

// request interceptor
globalAxiosInstance.interceptors.request.use(
  function (config) {
    // sent accesstoken
    config.headers.Authorization = `Bearer ${getAccessToken()}`;
    // config.headers["referer"] =
    //   config.headers["referer"] ?? getFirstPathSegment();
    return config;
  },
  function (error) {
    // Do something with request error
    return Promise.reject(error);
  },
);

// stack axios queries before refreshing
let isRefreshingToken = false;
let requestQueue = [];

const addRequestToQueue = (callback) => {
  requestQueue.push(callback);
};

const resolveQueueRequests = () => {
  requestQueue.forEach((callback) => callback());
  requestQueue = [];
};

const rejectQueueRequests = () => {
  requestQueue.forEach((callback) => callback(false));
  requestQueue = [];
};

// Add a response interceptor
globalAxiosInstance.interceptors.response.use(
  function (response) {
    return response;
  },
  function (error) {
    const originalRequest = error?.config;
    if (error?.response?.status === 401) {
      if (!isRefreshingToken) {
        isRefreshingToken = true;

        basicAxiosInstance
          .post("/api/Login/refresh-token", {
            refreshToken: getRefreshToken(),
          })
          .then(({ data = {} }) => {
            setAccessToken(data?.data?.jwtToken);
            resolveQueueRequests();
          })
          .catch(() => {
            rejectQueueRequests();
          })
          .finally(() => {
            isRefreshingToken = false;
          });
      }

      const retryOriginalRequest = new Promise((resolve, reject) => {
        addRequestToQueue((refreshed = true) => {
          if (refreshed) {
            resolve(globalAxiosInstance(originalRequest));
          }
          reject(originalRequest);
        });
      });
      return retryOriginalRequest;
    }
    return Promise.reject(error);
  },
);

export default globalAxiosInstance;
