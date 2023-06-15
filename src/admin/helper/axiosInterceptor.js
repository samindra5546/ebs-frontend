import {
  getAccessToken,
  getRefreshToken,
  removeTokens,
  setAccessToken,
  setRefreshToken,
} from "./localStorage";

import axios from "axios";
import { BASE_URL } from "./API";
import queryClient from "./queryClient";

const globalAxiosInstance = axios.create({ baseURL: BASE_URL });
export const basicAxiosInstance = axios.create({ baseURL: BASE_URL });

// request interceptor
globalAxiosInstance.interceptors.request.use(
  function (config) {
    // sent accesstoken
    config.headers.Authorization = `Bearer ${getAccessToken()}`;
    return config;
  },
  function (error) {
    // Do something with request error
    return Promise.reject(error);
  }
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
    const jwtToken = getAccessToken();
    const refreshToken = getRefreshToken();
    if (response?.data?.statusCode === 401 && !!refreshToken && !!jwtToken) {
      const originalRequest = response.config;
      if (!isRefreshingToken) {
        isRefreshingToken = true;

        basicAxiosInstance
          .post("/api/Login/refresh-token", {
            jwtToken,
            refreshToken,
          })
          .then(({ data } = {}) => {
            // console.log(data);
            if (data?.statusCode === 200) {
              setAccessToken(data?.data?.jwtToken);
              setRefreshToken(data?.data?.refreshToken);
              resolveQueueRequests();
            } else {
              removeTokens();
              queryClient.resetQueries();
              rejectQueueRequests();
            }
          })
          // .catch(({ response }) => {
          //   console.log(response?.data?.data);
          //   if (Boolean(response?.status === 401)) {
          //     removeTokens();
          //   }
          //   rejectQueueRequests();
          // })
          .finally(() => {
            isRefreshingToken = false;
          });
      }

      const retryOriginalRequest = new Promise((resolve, reject) => {
        addRequestToQueue((refreshed = true) => {
          if (refreshed) {
            resolve(globalAxiosInstance(originalRequest));
          }
          resolve(originalRequest);
        });
      });
      return retryOriginalRequest;
    }
    return response;
  },
  function (error) {
    // Do something with request error
    return Promise.reject(error);
  }
);

export default globalAxiosInstance;
