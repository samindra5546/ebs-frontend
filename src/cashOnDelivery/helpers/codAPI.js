import axios from 'axios';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';

const PROD_INSURANCE_ADMIN_BASE_URL = 'http://18.138.20.165:5052';

export const INSURANCE_ADMIN_BASE_URL =
  import.meta.env.VITE_INSURANCE_ADMIN_BASE_URL ??
  PROD_INSURANCE_ADMIN_BASE_URL;

const codAPI = axios.create({ baseURL: INSURANCE_ADMIN_BASE_URL });

// inject Token Interceptors
setTimeout(() => {
  tokenInterceptorInjection(codAPI);
}, 0);

export default codAPI;
