import axios from 'axios';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';

const PROD_GREETINGS_ADMIN_BASE_URL = 'http://192.168.145.158:5004';

export const GREETINGS_ADMIN_BASE_URL =
  import.meta.env.VITE_GREETINGS_ADMIN_BASE_URL ??
  PROD_GREETINGS_ADMIN_BASE_URL;

const greetingsAPI = axios.create({ baseURL: GREETINGS_ADMIN_BASE_URL });

// inject Token Interceptors
setTimeout(() => {
  tokenInterceptorInjection(greetingsAPI);
}, 0);

export default greetingsAPI;
