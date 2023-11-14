import axios from "axios";
import { FLIGHT_ADMIN_BASE_URL } from "../flight/helpers/flightAPI";
import flightQueryClient from "../flight/helpers/flightQueryClient";
import {
  getAccessToken,
  getRefreshToken,
  removeTokens,
  setAccessToken,
} from "./localStorage";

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
    config.headers.Authorization = "Bearer " + getAccessToken();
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
        axios
          .post(`${FLIGHT_ADMIN_BASE_URL}/api/Login/refresh-token`, {
            refreshToken,
          })
          .then(({ data = {} }) => {
            setAccessToken(data?.data?.jwtToken);
            processRequestQueue(data?.data?.jwtToken);
          })
          .catch(() => {
            removeTokens();
            processRequestQueue(false);
            flightQueryClient.resetQueries();
          })
          .finally(() => {
            isRefreshingToken = false;
          });
      }

      // Add request to queue
      return new Promise((resolve, reject) => {
        addRequestToQueue((accessToken) => {
          if (accessToken) {
            originalRequest.headers["Authorization"] = "Bearer " + accessToken;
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
