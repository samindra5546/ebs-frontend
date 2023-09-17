import axios from "axios";
import {
  getAccessToken,
  getRefreshToken,
  setAccessToken,
} from "../../utilities/localStorage";

// BACKEND URLs
/**
 * 
 DO NOT CHANGE THIS FILE !!
 * 
 Update VITE_* in .env file 
 for local development backend URL
 * 
**/

const PROD_FLIGHT_BASE_URL = "http://192.168.168.28:7081";
const PROD_FLIGHT_ADMIN_BASE_URL = "http://192.168.168.28:8085";

export const FLIGHT_BASE_URL =
  import.meta.env.VITE_FLIGHT_BASE_URL ?? PROD_FLIGHT_BASE_URL;

export const FLIGHT_ADMIN_BASE_URL =
  import.meta.env.VITE_FLIGHT_ADMIN_BASE_URL ?? PROD_FLIGHT_ADMIN_BASE_URL;

const flightAPI = axios.create({ baseURL: FLIGHT_ADMIN_BASE_URL });

//#region  request interceptor
flightAPI.interceptors.request.use(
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
//#endregion

//#region  stack axios queries before refreshing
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
flightAPI.interceptors.response.use(
  function (response) {
    return response;
  },
  function (error) {
    const originalRequest = error?.config;
    if (error?.response?.status === 401) {
      if (!isRefreshingToken) {
        isRefreshingToken = true;

        axios
          .post(`${FLIGHT_ADMIN_BASE_URL}/api/Login/refresh-token"`, {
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
            resolve(flightAPI(originalRequest));
          }
          reject(originalRequest);
        });
      });
      return retryOriginalRequest;
    }
    return Promise.reject(error);
  },
);
//#endregion

export default flightAPI;
