import axios from 'axios';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';

const PROD_GROUPFARE_ADMIN_BASE_URL = 'http://192.168.61.26:5003';

export const GROUPFARE_ADMIN_BASE_URL =
  import.meta.env.VITE_GROUPFARE_ADMIN_BASE_URL ??
  PROD_GROUPFARE_ADMIN_BASE_URL;

const groupFareAPI = axios.create({ baseURL: GROUPFARE_ADMIN_BASE_URL });

// inject Token Interceptors
tokenInterceptorInjection(groupFareAPI);

// encryptionInterceptorInjection(groupFareAPI);

export default groupFareAPI;
