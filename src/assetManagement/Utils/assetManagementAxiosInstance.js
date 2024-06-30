import axios from 'axios';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';
import { PROD_ACCOUNTING_BASE_URL } from '../../constants/prodVariables';


export const ASSET_MGMT_BASE_URL = 'asset-management-base-URL' // has to be updated in the .env
//   import.meta.env.VITE_ACCOUNTING_BASE_URL ?? PROD_ACCOUNTING_BASE_URL;

const assetManagementAxiosInstance = axios.create({
  baseURL: ASSET_MGMT_BASE_URL
});

// inject Token Interceptors
tokenInterceptorInjection(assetManagementAxiosInstance);

export default assetManagementAxiosInstance;

