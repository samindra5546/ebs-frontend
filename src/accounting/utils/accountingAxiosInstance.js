import axios from 'axios';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';
import { ACCOUNTING_BASE_URL } from '../../constants/ServerEndpoints';

// BACKEND URLs
/**
 * 
 DO NOT CHANGE THIS FILE !!
 * 
 Update VITE_* in .env file 
 for local development backend URL
 * 
**/

const accountingAxiosInstance = axios.create({
  baseURL: ACCOUNTING_BASE_URL
});

// inject Token Interceptors
tokenInterceptorInjection(accountingAxiosInstance);

export default accountingAxiosInstance;

