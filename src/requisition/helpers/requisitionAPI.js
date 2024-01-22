import axios from 'axios';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';

const PROD_REQUISITION_ADMIN_BASE_URL = 'http://192.168.61.26:5301';

export const REQUISITION_ADMIN_BASE_URL =
  import.meta.env.VITE_REQUISITION_ADMIN_BASE_URL ??
  PROD_REQUISITION_ADMIN_BASE_URL;

const requisitionAPI = axios.create({ baseURL: REQUISITION_ADMIN_BASE_URL });

// inject Token Interceptors
  tokenInterceptorInjection(requisitionAPI);

export default requisitionAPI;
