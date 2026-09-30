// Where the signed-in session is saved by auth.setup.js and read by every
// other spec. Gitignored: it holds a live access token.
export const STORAGE_STATE = 'e2e/.auth/user.json';

// Credentials come from the environment only - .env.e2e locally, masked
// pipeline variables in CI. Never hardcode them in a spec.
export const getCredentials = () => {
  const user = process.env.E2E_USER;
  const password = process.env.E2E_PASSWORD;
  if (!user || !password) {
    throw new Error(
      'E2E_USER / E2E_PASSWORD are not set. Copy .env.e2e.example to ' +
        '.env.e2e and fill them in (or set them as CI variables).'
    );
  }
  return { user, password };
};
