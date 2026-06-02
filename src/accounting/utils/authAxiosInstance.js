import axios from 'axios';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';
import { AUTH_ADMIN_BASE_URL } from '../../constants/ServerEndpoints';

// BACKEND URLs
/**
 * 
 DO NOT CHANGE THIS FILE !!
 * 
 Update VITE_* in .env file 
 for local development backend URL
 * 
**/

const authAxiosInstance = axios.create({
  baseURL: AUTH_ADMIN_BASE_URL
});

// inject Token Interceptors
tokenInterceptorInjection(authAxiosInstance);

export default authAxiosInstance;
