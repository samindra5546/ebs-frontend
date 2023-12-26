import axios from 'axios';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';

// BACKEND URLs
/**
 * 
 DO NOT CHANGE THIS FILE !!
 * 
 Update VITE_* in .env file 
 for local development backend URL
 * 
**/

const PROD_ACCOUNTING_ADMIN_BASE_URL =
  import.meta.env.VITE_ACCOUNTING_ADMIN_PROD_URL ??
  'http://192.168.145.158:5300';

export const ACCOUNTING_ADMIN_BASE_URL =
  import.meta.env.VITE_ACCOUNTING_ADMIN_BASE_URL ??
  PROD_ACCOUNTING_ADMIN_BASE_URL;

const accountingAxiosInstance = axios.create({
  baseURL: ACCOUNTING_ADMIN_BASE_URL
});

// inject Token Interceptors
setTimeout(() => {
  tokenInterceptorInjection(accountingAxiosInstance);
}, 0);

export default accountingAxiosInstance;
