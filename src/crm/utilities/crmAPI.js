import axios from 'axios';
import { CRM_ADMIN_BASE_URL } from '../../constants/ServerEndpoints';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';

const crmAPI = axios.create({ baseURL: CRM_ADMIN_BASE_URL });

// inject Token Interceptors
tokenInterceptorInjection(crmAPI);

export default crmAPI;
