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
 * Splits a release description into displayable lines.
 *
 * Descriptions are plain text with newlines, and authors write them both ways -
 * with a leading "- " per line, or as bare lines (both appear in the sample).
 * The bullet is stripped so the list renders one way regardless of which the
 * author used.
 */
export const releaseNotes = (description) =>
  (description ?? '')
    .split('\n')
    .map((line) => line.trim().replace(/^[-*•]\s*/, ''))
    .filter(Boolean);

/**
 * Newest first, by whatever date each tag actually has.
 *
 * The API's own order is not guaranteed to be chronological, and "which one is
 * latest" drives the Latest badge - so it is derived here rather than trusted.
 */
export const sortByNewest = (tags = []) =>
  [...(tags ?? [])].sort((a, b) => {
    const da = new Date(releaseDate(a) ?? 0).getTime();
    const db = new Date(releaseDate(b) ?? 0).getTime();
    return db - da;
  });

/** A merge commit lists more than one parent. */
export const isMergeCommit = (commit) => (commit?.parent_ids?.length ?? 0) > 1;
