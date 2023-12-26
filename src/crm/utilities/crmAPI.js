import axios from 'axios';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';

const PROD_CRM_ADMIN_BASE_URL = 'http://192.168.145.158:5005';
const DEV_CRM_ADMIN_BASE_URL = import.meta.env.VITE_CRM_ADMIN_BASE_URL;

export const CRM_ADMIN_BASE_URL =
  DEV_CRM_ADMIN_BASE_URL ?? PROD_CRM_ADMIN_BASE_URL;

const crmAPI = axios.create({ baseURL: CRM_ADMIN_BASE_URL });

// inject Token Interceptors
setTimeout(() => {
  tokenInterceptorInjection(crmAPI);
}, 0);

export default crmAPI;
