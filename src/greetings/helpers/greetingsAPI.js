import axios from 'axios';
import { GREETINGS_ADMIN_BASE_URL } from '../../constants/ServerEndpoints';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';

const greetingsAPI = axios.create({ baseURL: GREETINGS_ADMIN_BASE_URL });

// inject Token Interceptors
tokenInterceptorInjection(greetingsAPI);

export default greetingsAPI;
