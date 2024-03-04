import axios from 'axios';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';

export const REQUISITION_BASE_URL = 'http://acctapproval.triplover.com:8000';

const requisitionAPI = axios.create({ baseURL: REQUISITION_BASE_URL });

// inject Token Interceptors
  tokenInterceptorInjection(requisitionAPI);

export default requisitionAPI;
