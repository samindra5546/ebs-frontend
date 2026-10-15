/**
 * The running build's release version, stamped in at build time - never
 * edited by hand and never fetched from the backend.
 *
 * CI passes `git describe --tags --match "<client>/v*"` to `docker build` as
 * the APP_VERSION build arg, which the Dockerfile hands to Vite as
 * VITE_APP_VERSION (README > CI/CD > Release version). Vite inlines it into the
 * bundle, so it always names the code the browser is actually running - a
 * stored value would not, for a browser still holding a cached older bundle.
 *
 * Not set: `vDevelopment` on the local dev server, and an empty string in a
 * production build, so a deployment whose pipeline does not pass the arg shows
 * nothing rather than a misleading `vDevelopment`. `DEV` is decided at BUILD
 * time (`vite` serve -> true, `vite build` -> false), not by which server the
 * bundle runs on - the deployed dev server is a production build too.
 */
const RAW_VERSION =
  import.meta.env.VITE_APP_VERSION?.trim() ||
  (import.meta.env.DEV ? 'vDevelopment' : '');

// `git describe` appends `-<commits since the tag>-g<sha>` when the branch has
// moved past its tag, which deployment branches usually have.
const DESCRIBE_SUFFIX = /-\d+-g[0-9a-f]+$/;

/** Exact build identity, e.g. `airastra/v1.1.0-16-ga012738e5`. */
export const APP_VERSION_FULL = RAW_VERSION;

/** Display form, e.g. `v1.1.0` - client prefix and describe suffix dropped. */
export const APP_VERSION_LABEL = RAW_VERSION.slice(
  RAW_VERSION.lastIndexOf('/') + 1
).replace(DESCRIBE_SUFFIX, '');
