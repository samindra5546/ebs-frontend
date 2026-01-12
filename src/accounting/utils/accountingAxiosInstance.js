import axios from 'axios';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';
import { PROD_ACCOUNTING_BASE_URL } from '../../constants/prodVariables';

// BACKEND URLs
/**
 * 
 DO NOT CHANGE THIS FILE !!
 * 
 Update VITE_* in .env file 
 for local development backend URL
 * 
**/

export const ACCOUNTING_BASE_URL =
  import.meta.env.VITE_ACCOUNTING_BASE_URL ?? PROD_ACCOUNTING_BASE_URL;

const accountingAxiosInstance = axios.create({
  baseURL: ACCOUNTING_BASE_URL
});

// inject Token Interceptors
tokenInterceptorInjection(accountingAxiosInstance);

// accounting-only header
// accountingAxiosInstance.interceptors.request.use((config) => {
//   config.headers['X-Branch-Id'] = 2;
//   return config;
// });

export default accountingAxiosInstance;

