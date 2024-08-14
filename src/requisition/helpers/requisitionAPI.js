import axios from 'axios';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';
import { PROD_REQUISITION_BASE_URL } from '../../constants/prodVariables';

export const REQUISITION_BASE_URL =
  import.meta.env.VITE_REQUISITION_BASE_URL ?? PROD_REQUISITION_BASE_URL;

const requisitionAPI = axios.create({ baseURL: REQUISITION_BASE_URL });

// inject Token Interceptors
tokenInterceptorInjection(requisitionAPI);

export default requisitionAPI;

