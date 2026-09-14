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

  return version?.[0] || name || 'Untitled release';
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
 * is. Returns null for a bare tag (`v2.0`) or one with no version at all.
 */
export const releaseNamespace = (tag) => {
  const name = tag?.release?.tag_name || tag?.name || '';
  const version = name.match(/v\d[\w.+-]*$/i);

  if (!version) return null;

  // Drop the separator the stream was joined with - both `/` and `_` are in
  // use, so this trims whichever one it finds rather than assuming.
  const prefix = name.slice(0, version.index).replace(/[/_\-.]+$/, '');

  return prefix || null;
};

/**
 * Releases grouped by namespace, newest first WITHIN each group, and the
 * groups themselves ordered by whichever shipped most recently.
 *
 * Ordering groups by recency rather than alphabetically keeps the stream
 * someone is actually working on at the top, which is nearly always the one
 * they came to look at.
 *
 * Tags with no namespace collect under a null key so nothing is dropped.
 */
export const groupByNamespace = (tags = []) => {
  const groups = new Map();

  for (const tag of sortByNewest(tags)) {
    const key = releaseNamespace(tag);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(tag);
  }

  // sortByNewest already ordered the input, so each group's first entry is its
  // newest and the groups can be ranked on that alone.
  return [...groups.entries()]
    .map(([namespace, releases]) => ({ namespace, releases }))
    .sort(
      (a, b) =>
        new Date(releaseDate(b.releases[0]) ?? 0) -
        new Date(releaseDate(a.releases[0]) ?? 0)
    );
};

