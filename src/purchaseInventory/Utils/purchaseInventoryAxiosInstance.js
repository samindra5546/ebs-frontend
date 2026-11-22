// --- third-party packages ---
import axios from 'axios';

// --- other modules ---
import { PURCHASE_INVENTORY_BASE_URL } from '@/constants/ServerEndpoints';
import { getCachedUserInfo } from '@/context/userInfoQuery';
import tokenInterceptorInjection from '@/utilities/tokenInterceptorInjection';

/**
 * Every Purchase & Inventory API call goes through this instance - never
 * accounting's, even while both base URLs point at the same server. Accounting
 * lookups made from these pages (suppliers, departments, currencies, GLs...)
 * keep using accounting's hooks and do NOT get the department header.
 *
 * Update VITE_PURCHASE_INVENTORY_BASE_URL in .env for a local backend.
 */
const purchaseInventoryAxiosInstance = axios.create({
  baseURL: PURCHASE_INVENTORY_BASE_URL
});

// The user's department (GetUserInfobyToken `departmentId`). Sent only when the
// user has one - a user with no department gets no header at all, never an
// empty one. Read per request, so a refetched user info applies at once.
purchaseInventoryAxiosInstance.interceptors.request.use((config) => {
  const departmentId = getCachedUserInfo()?.departmentId;
  if (departmentId) {
    config.headers['X-Department-Id'] = departmentId;
  }
  return config;
});

// Token, X-Branch-Id, X-Active-Route and the 401 refresh-and-retry (the retry
// re-sends the original headers, department included).
tokenInterceptorInjection(purchaseInventoryAxiosInstance);

export default purchaseInventoryAxiosInstance;
