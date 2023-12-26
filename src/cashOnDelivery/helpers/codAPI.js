import axios from 'axios';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';

const PROD_COD_ADMIN_BASE_URL = 'http://192.168.145.158:5001';

export const COD_ADMIN_BASE_URL =
  import.meta.env.VITE_FLIGHT_ADMIN_BASE_URL ?? PROD_COD_ADMIN_BASE_URL;

const codAPI = axios.create({ baseURL: COD_ADMIN_BASE_URL });

// inject Token Interceptors
setTimeout(() => {
  tokenInterceptorInjection(codAPI);
}, 0);

export default codAPI;
