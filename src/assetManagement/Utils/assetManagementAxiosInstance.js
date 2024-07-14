import axios from 'axios';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';
import { PROD_ASSET_MGMT_BASE_URL } from '../../constants/prodVariables';

export const ASSET_MGMT_BASE_URL =
  import.meta.env.VITE_ASSET_MGMT_BASE_URL ?? PROD_ASSET_MGMT_BASE_URL; // has to be updated in the .env

const assetManagementAxiosInstance = axios.create({
  baseURL: ASSET_MGMT_BASE_URL
});

// inject Token Interceptors
tokenInterceptorInjection(assetManagementAxiosInstance);

export default assetManagementAxiosInstance;

