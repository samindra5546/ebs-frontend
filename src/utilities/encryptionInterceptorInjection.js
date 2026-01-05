import { ON_PRODUCTION } from '../constants/envVariables';
import { decryptData, encryptData } from './encryptionUtils';

const encryptUrlParams = (urlWithParams = '') => {
  const [apiEndpoint, searchParamString] = urlWithParams.split('?');
  return !searchParamString
    ? urlWithParams
    : `${apiEndpoint}?${encryptData(searchParamString)}`;
};

const encryptionInterceptorInjection = (axiosInterceptor) => {
  if (ON_PRODUCTION) {
    axiosInterceptor.interceptors.request.use((request) => {
      request.url = encryptUrlParams(request?.url);

      if (request?.data) {
        request.transformRequest = encryptData;
      }

      return request;
    });

    axiosInterceptor.interceptors.response.use(
      (response) => {
        if (response?.data) {
          response.data = decryptData(response.data);
        }

        return response;
      },
      (error) => {
        if (error?.response?.data) {
          error.response.data = decryptData(error?.response?.data);
        }

        return Promise.reject(error);
      }
    );
  }
};

export default encryptionInterceptorInjection;
