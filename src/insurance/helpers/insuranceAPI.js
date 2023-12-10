import axios from 'axios';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';

const PROD_INSURANCE_ADMIN_BASE_URL = 'http://192.168.145.158:5002';

export const INSURANCE_ADMIN_BASE_URL =
  import.meta.env.VITE_INSURANCE_ADMIN_BASE_URL ??
  PROD_INSURANCE_ADMIN_BASE_URL;

const insuranceAPI = axios.create({ baseURL: INSURANCE_ADMIN_BASE_URL });

// inject Token Interceptors
setTimeout(() => {
  tokenInterceptorInjection(insuranceAPI);
}, 0);

export default insuranceAPI;
