import axios from 'axios';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';

const REQUISITION_BASE_URL__FALLBACK = 'http://18.138.20.165:6301';

export const REQUISITION_BASE_URL =
  import.meta.env.VITE_REQUISITION_BASE_URL ?? REQUISITION_BASE_URL__FALLBACK;

const requisitionAPI = axios.create({ baseURL: REQUISITION_BASE_URL });

// inject Token Interceptors
tokenInterceptorInjection(requisitionAPI);

export default requisitionAPI;

