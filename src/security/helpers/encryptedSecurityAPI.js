import axios from 'axios';
import { AUTH_ADMIN_BASE_URL } from '../../constants/ServerEndpoints';
import { decryptData, encryptData } from '../../utilities/encryptionUtils';
import { getAccessToken } from '../../utilities/localStorage';

const encryptedSecurityAPI = axios.create({ baseURL: AUTH_ADMIN_BASE_URL });

encryptedSecurityAPI.interceptors.request.use((request) => {
  const accessToken = getAccessToken();
  if (!request.headers.Authorization && accessToken) {
    request.headers.Authorization = `Bearer ${accessToken}`;
  }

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

  request.transformResponse = decryptData;

  return request;
});

export default encryptedSecurityAPI;
