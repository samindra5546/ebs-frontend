import axios from 'axios';
import { INDIGO_BASE_URL } from '../../constants/ServerEndpoints';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';

const indigoAPI = axios.create({ baseURL: INDIGO_BASE_URL });

// inject Token Interceptors
tokenInterceptorInjection(indigoAPI);

// encryptionInterceptorInjection(indigoAPI);

export default indigoAPI;
