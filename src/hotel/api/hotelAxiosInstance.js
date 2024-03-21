import axios from 'axios';
import { FLIGHT_ADMIN_BASE_URL } from '../../constants/ServerEndpoints';
import { HOTEL_BASE_URL } from './hotelApi';
import {
  getAccessToken,
  getRefreshToken,
  setAccessToken
} from '../../utilities/localStorage';

export const globalAxiosInstance = axios.create({
  baseURL: FLIGHT_ADMIN_BASE_URL
});
export const basicAxiosInstance = axios.create({
  baseURL: FLIGHT_ADMIN_BASE_URL
});
export const hotelBackEnd = axios.create({ baseURL: HOTEL_BASE_URL });

// request interceptor
hotelBackEnd.interceptors.request.use(
  (config) => {
    // sent accesstoken
    config.headers.Authorization = `Bearer ${getAccessToken()}`;
    return config;
  },
  (error) => {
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
hotelBackEnd.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const originalRequest = error?.config;
    if (error?.response?.status === 401) {
      if (!isRefreshingToken) {
        isRefreshingToken = true;
        // console.log(getRefreshToken());

        basicAxiosInstance
          .post('/api/Login/refresh-token', {
            refreshToken: getRefreshToken()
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
  }
);

export default hotelBackEnd;
