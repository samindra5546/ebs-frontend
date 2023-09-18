import axios from "axios";
import { FLIGHT_ADMIN_BASE_URL } from "../flight/helpers/flightAPI";
import {
  getAccessToken,
  getRefreshToken,
  setAccessToken,
} from "./localStorage";

const tokenInterceptorInjection = (axiosInstance) => {
  let isRefreshingToken = false;
  let requestQueue = [];

  axiosInstance.interceptors.request.use(
    (config) => {
      config.headers.Authorization = `Bearer ${getAccessToken()}`;
      // config.headers["referer"] = config.headers["referer"] ?? getFirstPathSegment();
      return config;
    },
    (error) => Promise.reject(error),
  );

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

  axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
      const originalRequest = error?.config;
      if (error?.response?.status === 401) {
        if (!isRefreshingToken) {
          isRefreshingToken = true;

          axios
            .post(`${FLIGHT_ADMIN_BASE_URL}/api/Login/refresh-token`, {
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
              resolve(axiosInstance(originalRequest));
            }
            reject(originalRequest);
          });
        });
        return retryOriginalRequest;
      }
      return Promise.reject(error);
    },
  );
};

export default tokenInterceptorInjection;
