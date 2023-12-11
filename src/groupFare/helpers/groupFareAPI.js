import axios from 'axios';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';

const PROD_GROUPFARE_ADMIN_BASE_URL = 'http://18.138.20.165:5053';

export const GROUPFARE_ADMIN_BASE_URL =
  import.meta.env.VITE_GROUPFARE_ADMIN_BASE_URL ??
  PROD_GROUPFARE_ADMIN_BASE_URL;

const groupFareAPI = axios.create({ baseURL: GROUPFARE_ADMIN_BASE_URL });

// inject Token Interceptors
setTimeout(() => {
  tokenInterceptorInjection(groupFareAPI);
}, 0);

export default groupFareAPI;
