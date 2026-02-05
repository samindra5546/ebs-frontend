import axios from 'axios';
import { AUTH_ADMIN_BASE_URL } from '../../constants/ServerEndpoints';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';

const securityAPI = axios.create({ baseURL: AUTH_ADMIN_BASE_URL });

// inject Token Interceptors
tokenInterceptorInjection(securityAPI);

export default securityAPI;

