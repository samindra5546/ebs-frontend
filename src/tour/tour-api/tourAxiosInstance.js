import axios from "axios";
import { BASE_URL } from "../../helper/API";
import { TOUR_BASE_URL } from "./tourApi";
<<<<<<< HEAD
import {
  getAccessToken,
  getRefreshToken,
  setAccessToken,
} from "../../helper/localStorage";
=======
import { getAccessToken, getRefreshToken, setAccessToken } from "../../helper/localStorage";


>>>>>>> 7533ef531ca7c500d4854697d05c324daf8763d6

const globalAxiosInstance = axios.create({ baseURL: BASE_URL });
export const basicAxiosInstance = axios.create({ baseURL: BASE_URL });
export const tourBackEnd = axios.create({ baseURL: TOUR_BASE_URL });

// request interceptor
tourBackEnd.interceptors.request.use(
  function (config) {
    // sent accesstoken
    config.headers.Authorization = `Bearer ${getAccessToken()}`;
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
tourBackEnd.interceptors.response.use(
  function (response) {
    return response;
  },
  function (error) {
    const originalRequest = error?.config;
    if (Boolean(error?.response?.status === 401)) {
      if (!isRefreshingToken) {
        isRefreshingToken = true;
        // console.log(getRefreshToken());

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

export default tourBackEnd;
