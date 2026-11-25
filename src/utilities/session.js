// --- other modules ---
import encryptedSecurityAPI from '@/security/helpers/encryptedSecurityAPI';

// --- local ---
import { removeFirebaseServiceWorker } from './firebaseFcm';
import {
  clearLocalStorage,
  hasPendingLogout,
  setAccessToken,
  setPendingLogout
} from './localStorage';

// Auth keeps the refresh token in an HttpOnly, SameSite=Strict cookie, which
// the browser stores and sends only on credentialed requests to the same site.
// X-Requested-With is Auth's CSRF check on RefreshToken and UserLogout.
export const sessionRequestConfig = () => ({
  withCredentials: true,
  headers: { 'X-Requested-With': 'usb-spa' }
});

// No body: Auth reads the refresh token from the cookie and rotates it.
export const refreshAccessToken = () =>
  encryptedSecurityAPI
    .post('/api/Login/RefreshToken', undefined, sessionRequestConfig())
    .then((response) => {
      const jwtToken = response?.data?.data?.jwtToken;
      if (!jwtToken) throw new Error('RefreshToken returned no access token');
      setAccessToken(jwtToken);
      return jwtToken;
    });

// 400/401 means Auth refused the session. Offline, a timeout or a 5xx says
// nothing about the session, so it must not log anyone out.
export const isSessionRejected = (error) => {
  if (!error?.isAxiosError) return true;
  const status = error?.response?.status;
  return status === 400 || status === 401;
};

const LOGOUT_REQUEST_TIMEOUT_MS = 2000;
let isLoggingOut = false;

const requestLogout = () =>
  encryptedSecurityAPI.post(
    '/api/Login/UserLogout',
    undefined,
    sessionRequestConfig()
  );

// A logout that did not reach Auth left the refresh cookie valid, so login
// sends UserLogout again first. Login must wait for it: its cookie deletion
// arriving after the login would delete the new cookie. Never rejects.
export const completePendingLogout = () =>
  hasPendingLogout()
    ? requestLogout().then(
        () => setPendingLogout(false),
        () => {}
      )
    : Promise.resolve();

// UserLogout is awaited (capped) because leaving the page can cancel it.
export const logout = async () => {
  if (isLoggingOut) return;
  isLoggingOut = true;

  const isRevoked = await Promise.race([
    requestLogout().then(
      () => true,
      () => false
    ),
    new Promise((resolve) =>
      setTimeout(() => resolve(false), LOGOUT_REQUEST_TIMEOUT_MS)
    )
  ]);

  clearLocalStorage();
  setPendingLogout(!isRevoked);
  sessionStorage.clear();
  removeFirebaseServiceWorker();
  window.location.href = '/login';
};
