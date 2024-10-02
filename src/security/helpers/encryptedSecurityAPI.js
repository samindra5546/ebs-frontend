import axios from 'axios';
import { AUTH_ADMIN_BASE_URL } from '../../constants/ServerEndpoints';
import { decryptData, encryptData } from '../../utilities/encryptionUtils';

const encryptedSecurityAPI = axios.create({ baseURL: AUTH_ADMIN_BASE_URL });

encryptedSecurityAPI.interceptors.request.use(
  (request) => {
    const [apiEndpoint, searchParamString] = request.url
      ? request.url.split('?')
      : [];
    if (searchParamString) {
      request.url = `${apiEndpoint}?${encryptData(searchParamString)}`;
    }

    if (request.data) {
      request.headers['Content-Type'] = 'application/json';
      request.transformRequest = encryptData;
    }

    return request;
  },
  (error) => {
    return Promise.reject(error);
  }
);

encryptedSecurityAPI.interceptors.response.use(
  (response) => {
    if (response?.data) {
      response.data = decryptData(response.data);
    }
    return response;
  },
  (error) => {
    if (error?.response?.data) {
      error.response.data = decryptData(error.response.data);
    }
    return Promise.reject(error);
  }
);

export default encryptedSecurityAPI;
