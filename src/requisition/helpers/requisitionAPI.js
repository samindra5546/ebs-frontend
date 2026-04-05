import axios from 'axios';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';
import { REQUISITION_BASE_URL } from '../../constants/ServerEndpoints';

const requisitionAPI = axios.create({ baseURL: REQUISITION_BASE_URL });

// inject Token Interceptors
tokenInterceptorInjection(requisitionAPI);

export default requisitionAPI;

