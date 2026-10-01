// --- third-party packages ---
import axios from 'axios';

// --- other modules ---
import { REVENUE_BASE_URL } from '@/constants/ServerEndpoints';
import tokenInterceptorInjection from '@/utilities/tokenInterceptorInjection';

/**
 * Base-URL isolation for the revenue service.
 *
 * Every revenue hook talks through THIS instance, never the accounting one -
 * same rule the asset and reconciliation modules follow. A deliberate
 * cross-module lookup (e.g. a Chart of Account dropdown) may use the
 * accounting instance directly, but revenue's own entities must not.
 */
const revenueAxiosInstance = axios.create({
  baseURL: REVENUE_BASE_URL
});

// inject Token Interceptors
tokenInterceptorInjection(revenueAxiosInstance);

export default revenueAxiosInstance;
