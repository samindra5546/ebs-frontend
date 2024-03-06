import axios from 'axios';
import { GROUPFARE_ADMIN_BASE_URL } from '../../constants/ServerEndpoints';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';

const groupFareAPI = axios.create({ baseURL: GROUPFARE_ADMIN_BASE_URL });

// inject Token Interceptors
tokenInterceptorInjection(groupFareAPI);

// encryptionInterceptorInjection(groupFareAPI);

export default groupFareAPI;
