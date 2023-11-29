import axios from 'axios';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';

const PROD_INSURANCE_ADMIN_BASE_URL = 'http://18.138.20.165:5020';

export const INSURANCE_ADMIN_BASE_URL =
  import.meta.env.VITE_INSURANCE_ADMIN_BASE_URL ??
  PROD_INSURANCE_ADMIN_BASE_URL;

const insuranceAPI = axios.create({ baseURL: INSURANCE_ADMIN_BASE_URL });

// inject Token Interceptors
setTimeout(() => {
  tokenInterceptorInjection(insuranceAPI);
}, 0);

export default insuranceAPI;
