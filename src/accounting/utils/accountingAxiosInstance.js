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
  'http://18.138.20.165:6300';
  // 'http://192.168.61.26:5300';

export const ACCOUNTING_ADMIN_BASE_URL =
  import.meta.env.VITE_ACCOUNTING_ADMIN_BASE_URL ??
  PROD_ACCOUNTING_ADMIN_BASE_URL;

const accountingAxiosInstance = axios.create({
  baseURL: ACCOUNTING_ADMIN_BASE_URL
});

// inject Token Interceptors
tokenInterceptorInjection(accountingAxiosInstance);

export default accountingAxiosInstance;
