// --- third-party packages ---
import axios from 'axios';

// --- other modules ---
import { RECONCILIATION_BASE_URL } from '@/constants/ServerEndpoints';
import tokenInterceptorInjection from '@/utilities/tokenInterceptorInjection';

/**
 * Base-URL isolation for the reconciliation service.
 *
 * Every reconciliation hook talks through THIS instance, never the accounting
 * one - same rule the asset module follows (see
 * .claude/memory/asset-management-guide.md). A deliberate cross-module lookup
 * (e.g. a Chart of Account dropdown) may use the accounting instance directly,
 * but reconciliation's own entities must not.
 */
const reconciliationAxiosInstance = axios.create({
  baseURL: RECONCILIATION_BASE_URL
});

// inject Token Interceptors
tokenInterceptorInjection(reconciliationAxiosInstance);

export default reconciliationAxiosInstance;
