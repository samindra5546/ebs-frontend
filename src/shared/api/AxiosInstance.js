import axios from 'axios';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';

export const createAxiosInstance = (baseURL) => {
  const backend = axios.create({ baseURL });
  tokenInterceptorInjection(backend);
  return backend;
};
