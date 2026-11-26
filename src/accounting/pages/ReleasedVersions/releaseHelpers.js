// --- third-party packages ---
import moment from 'moment';

// --- @accounting module ---
import { RELEASED_VERSIONS_ROUTE } from '@accounting/utilities/pathName';

export const RELEASED_VERSIONS_PATH = `/${RELEASED_VERSIONS_ROUTE}`;

/**
 * The details page takes the tag as a QUERY parameter, not a path segment:
 * tag names contain `/` (`airastra/v1.1.0`), and an encoded `%2F` in a path is
 * decoded back to a separator by some proxies before the router sees it.
 */
export const releaseDetailsHref = (tagName) =>
  `${RELEASED_VERSIONS_PATH}/details?${new URLSearchParams({ tag: tagName })}`;

export const DEPLOYMENT_STATUS_PATH = `${RELEASED_VERSIONS_PATH}/status`;

/** The status table, optionally pre-filtered to one stakeholder status. */
export const deploymentStatusHref = (status) =>
  status
    ? `${DEPLOYMENT_STATUS_PATH}?${new URLSearchParams({ status })}`
    : DEPLOYMENT_STATUS_PATH;

/**
 * Shape helpers for the release feed.
 *
 * The payload is a GitLab tags response passed through by the backend, so a few
 * fields are only conditionally present and every one of these is a real case
 * in that API rather than defensive padding:
 *
 *  - `release` is null for a tag that was pushed without release notes.
 *  - `release.description` can be an empty string.
 *  - the tag's own `created_at` is null for a lightweight (non-annotated) tag,
 *    which is exactly what the sample payload shows - so the commit's own
 *    `committed_date` is the only reliable date.
 */

/** The date to show for a release: the tag's, else the commit it points at. */
export const releaseDate = (tag) =>
  tag?.created_at ??
  tag?.commit?.committed_date ??
  tag?.commit?.created_at ??
  null;

/**
 * GitLab dates carry their own offset (`2026-09-23T15:34:22.000+06:00`), so
 * they are formatted in LOCAL time. The app's `dateFormatter` is UTC on
 * purpose (backend dates arrive without a zone) and would put a release cut
 * before 06:00 on the previous day.
 */
export const formatReleaseDate = (date) =>
  date ? moment(date).format('DD MMM YYYY') : '';

/** "3 days ago" - how stale a deployment is matters more than the date. */
export const formatRelativeDate = (date) =>
  date ? moment(date).fromNow() : '';

/**
 * Newest first, by whatever date each tag actually has.
 *
 * The API's own order is not guaranteed to be chronological, and "which one is
 * latest" drives the Latest badge and every environment comparison - so it is
 * derived here rather than trusted.
 */
export const sortByNewest = (tags = []) =>
  [...(tags ?? [])].sort((a, b) => {
    const da = new Date(releaseDate(a) ?? 0).getTime();
    const db = new Date(releaseDate(b) ?? 0).getTime();
    return db - da;
  });

/** A merge commit lists more than one parent. */
export const isMergeCommit = (commit) => (commit?.parent_ids?.length ?? 0) > 1;

/**
 * The version to show as a release's heading.
 *
 * Tags in this repo carry a prefix - `abc/v1.2.2`, `demo_v1.1` - and the prefix
 * is the branch or stream the tag was cut on, not part of the version. Showing
 * it makes every heading longer without saying anything the card does not
 * already say, so the version is pulled out of it.
 *
 * Matched as "v followed by a digit, through to the end", which handles both
 * separators seen so far (`/` and `_`) without needing to know which, and keeps
 * suffixes like `v1.2.2-rc1` intact. The original casing is preserved - the
 * match is returned, not a rebuilt string.
 *
 * Anything with no version-looking segment falls back to the whole tag rather
 * than being truncated on a guess.
 */
export const releaseVersionLabel = (tag) => {
  const name = tag?.release?.tag_name || tag?.name || '';
  const version = name.match(/v\d[\w.+-]*$/i);

  // A tag whose version is not `v<digit>` (`usbmedical/vBackup_design`)
  // still drops its stream prefix, matching releaseNamespace's fallback.
  return (
    version?.[0] || name.slice(name.lastIndexOf('/') + 1) || 'Untitled release'
  );
};

/**
 * The namespace a tag belongs to - `usbleather` from `usbleather/v1.0.0`,
 * `demo` from `demo_v1.1`.
 *
 * Tags in this repo are per deployment stream, so the prefix is what says
 * WHICH product line a release belongs to. Two streams can and do ship the
 * same version number (`usbleather/v1.0.0` and `vibrant/v1.0.0` both exist),
 * which is exactly why the version alone is not enough to organise by.
 *
 * Derived as "everything before the version", using the same match as
 * `releaseVersionLabel` so the two can never disagree about where the split
 * is. Falls back to "everything before the last `/`" for a tag whose version
 * is not `v<digit>` (`usbmedical/vBackup_design`), so it still lands with its
 * stakeholder. Returns null for a bare tag (`v2.0`).
 */
export const releaseNamespace = (tag) => {
  const name = tag?.release?.tag_name || tag?.name || '';
  const version = name.match(/v\d[\w.+-]*$/i);

  if (!version) {
    const slash = name.lastIndexOf('/');
    return slash > 0 ? name.slice(0, slash) : null;
  }

  // Drop the separator the stream was joined with - both `/` and `_` are in
  // use, so this trims whichever one it finds rather than assuming. A loop,
  // not a trailing `[...]+$` regex, which backtracks super-linearly.
  let end = version.index;
  while (end > 0 && '/_-.'.includes(name[end - 1])) end -= 1;

  return name.slice(0, end) || null;
};
