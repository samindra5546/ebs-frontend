import axios from 'axios';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';
import { ASSET_MGMT_BASE_URL } from '../../constants/ServerEndpoints';

const assetManagementAxiosInstance = axios.create({
  baseURL: ASSET_MGMT_BASE_URL
});

// inject Token Interceptors
tokenInterceptorInjection(assetManagementAxiosInstance);

export default assetManagementAxiosInstance;

