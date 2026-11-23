// --- other modules ---
import securityQueryClient from '@/security/helpers/securityQueryClient';

/**
 * GetUserInfobyToken - fetched by UserProvider on the ROOT query client
 * (securityQueryClient, src/index.jsx). One key for both, so the reader below
 * can never look in the wrong place.
 */
export const USER_INFO_QUERY_KEY = ['/api/User/GetUserInfobyToken'];

/**
 * The signed-in user's info for code outside React (axios interceptors).
 * Read straight from the query cache, so it is current the moment the request
 * resolves or is refetched - no copy to keep in sync. `undefined` before it has
 * loaded and after logout (UserProvider's observer keeps it cached meanwhile).
 */
export const getCachedUserInfo = () =>
  securityQueryClient.getQueryData(USER_INFO_QUERY_KEY)?.data;
