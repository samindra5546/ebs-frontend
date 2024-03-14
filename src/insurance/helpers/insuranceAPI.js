import axios from 'axios';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';
import { INSURANCE_ADMIN_BASE_URL } from '../../constants/ServerEndpoints';

const insuranceAPI = axios.create({ baseURL: INSURANCE_ADMIN_BASE_URL });

// inject Token Interceptors
tokenInterceptorInjection(insuranceAPI);

export default insuranceAPI;
