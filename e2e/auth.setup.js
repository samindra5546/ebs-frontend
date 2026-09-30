import { expect, test as setup } from '@playwright/test';

import { getCredentials, STORAGE_STATE } from './support/constants.js';

// Logs in through the real UI once and saves the session (the access token
// lives in localStorage, which storageState captures). Runs fresh on every
// `playwright test`, so an expired token is never reused.
setup('authenticate', async ({ page }) => {
  const { user, password } = getCredentials();

  await page.goto('/login');
  await page.getByTestId('login-email').fill(user);
  await page.getByTestId('login-password').fill(password);
  await page.getByTestId('login-submit').click();

  // A successful login stores the token and does window.location.reload()
  // into the app. It can also stop at an OTP step (account has 2FA) or be
  // redirected to a forced password / authenticator setup. Wait for whichever
  // happens so each failure explains itself instead of timing out.
  const navbar = page.getByTestId('navbar');
  const otpInput = page.getByTestId('login-otp');

  let outcome = 'pending';
  await expect
    .poll(
      async () => {
        const url = page.url();
        if (/force-update-password/.test(url)) outcome = 'forced-password';
        else if (/force-update-authenticator/.test(url)) outcome = 'forced-2fa';
        else if (await otpInput.isVisible()) outcome = 'otp';
        else if (await navbar.isVisible()) outcome = 'app';
        return outcome;
      },
      {
        message:
          'Login did not reach the app. Check E2E_USER / E2E_PASSWORD, and ' +
          'that the backend this build points at is reachable.',
        timeout: 45_000
      }
    )
    .not.toBe('pending');

  const hints = {
    otp: 'The test account has 2FA enabled - use an account without it.',
    'forced-password':
      'The test account must change its default password first - do it once manually.',
    'forced-2fa':
      'The test account is being forced to set up an authenticator - use an account without that requirement.'
  };
  if (outcome !== 'app') throw new Error(hints[outcome]);

  await page.context().storageState({ path: STORAGE_STATE });
});
