import axios from 'axios';
import { COD_ADMIN_BASE_URL } from '../../constants/ServerEndpoints';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';

const codAPI = axios.create({ baseURL: COD_ADMIN_BASE_URL });

// inject Token Interceptors
tokenInterceptorInjection(codAPI);

export default codAPI;
