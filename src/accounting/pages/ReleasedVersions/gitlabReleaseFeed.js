// --- local ---
import {
  ENVIRONMENT,
  isQaTagKey,
  parseDeploymentBranch,
  stakeholderKey
} from './releaseModel';
import { releaseNamespace, sortByNewest } from './releaseHelpers';

/**
 * Local development can read the release history straight from GitLab, so the
 * page is usable before the backend endpoint exists.
 *
 * `import.meta.env.DEV` is NOT a convenience here, it is the security boundary.
 * Vite INLINES every referenced `import.meta.env.VITE_*` into the built
 * JavaScript (.env says so itself, and it is observable: the accounting base
 * URL is a literal in the shipped bundle today). A bare reference to
 * VITE_GIT_TOKEN would therefore ship a GitLab personal access token to every
 * browser that loads the app, readable from devtools by anyone.
 *
 * Because `import.meta.env.DEV` is replaced with the literal `false` in a
 * production build, everything guarded by GIT_API_ENABLED becomes dead code
 * and is dropped before the token is ever emitted. Keep that guard: reading
 * these two variables outside it re-introduces the leak.
 *
 * In any non-dev build the page falls back to GetReleasedVersions, unchanged.
 */
const GIT_TAGS_URL = import.meta.env.DEV
  ? import.meta.env.VITE_PROJECT_REPO
  : undefined;
const GIT_TOKEN = import.meta.env.DEV
  ? import.meta.env.VITE_GIT_TOKEN
  : undefined;

export const GIT_API_ENABLED = Boolean(GIT_TAGS_URL && GIT_TOKEN);

const PER_PAGE = 100;
// A safety stop for a runaway pager, not an expected limit.
const MAX_PAGES = 50;
// How far back to look for the tag a branch is running. Each step is one
// merge_base request; in practice the newest or second-newest tag matches.
const MAX_TAGS_CHECKED_PER_BRANCH = 30;

/**
 * Deliberately plain `fetch`, not the app's axios instance: that one carries
 * the accounting base URL and attaches this app's auth headers, neither of
 * which belongs on a request to GitLab.
 */
const gitGet = async (url) => {
  const response = await fetch(url, {
    headers: { 'PRIVATE-TOKEN': GIT_TOKEN }
  });

  if (!response.ok) {
    throw new Error(
      `GitLab returned ${response.status}. Check VITE_PROJECT_REPO and VITE_GIT_TOKEN.`
    );
  }

  return response;
};

/**
 * Every page of a GitLab list. The tags endpoint returns 20 rows by default,
 * which the original page silently stopped at - fine for 13 tags, not for the
 * hundreds this page is meant to track.
 */
const getAllPages = async (url) => {
  const rows = [];

  for (let page = 1; page && page <= MAX_PAGES; ) {
    const pageUrl = new URL(url);
    pageUrl.searchParams.set('per_page', String(PER_PAGE));
    pageUrl.searchParams.set('page', String(page));

    const response = await gitGet(pageUrl.toString());
    const batch = await response.json();
    rows.push(...batch);

    // X-Next-Page is the authoritative answer when CORS exposes it; a full
    // page is the fallback signal that another one may follow.
    const nextHeader = response.headers.get('x-next-page');
    if (nextHeader !== null) page = Number(nextHeader) || null;
    else page = batch.length === PER_PAGE ? page + 1 : null;
  }

  return rows;
};

/** `.../projects/<id>` from the configured tags URL. */
const projectApiBase = () => GIT_TAGS_URL.replace(/\/repository\/tags.*$/, '');

const isAncestor = async (base, ancestorSha, headSha) => {
  if (ancestorSha === headSha) return true;

  const url = new URL(`${base}/repository/merge_base`);
  url.searchParams.append('refs[]', ancestorSha);
  url.searchParams.append('refs[]', headSha);

  const mergeBase = await (await gitGet(url.toString())).json();
  return mergeBase?.id === ancestorSha;
};

/**
 * The newest of `candidates` (already newest first) that the branch head
 * contains - i.e. the tagged version that branch is running.
 */
const findRunningTag = async (base, candidates, headSha) => {
  for (const tag of candidates.slice(0, MAX_TAGS_CHECKED_PER_BRANCH)) {
    const tagSha = tag?.commit?.id ?? tag?.target;
    if (tagSha && (await isAncestor(base, tagSha, headSha))) return tag;
  }
  return null;
};

const tagNameOf = (tag) => tag?.release?.tag_name || tag?.name || null;

/**
 * The release feed, in the same shape the backend is asked to return (see
 * releaseModel.js): `{ data: tags, deployments: [...] }`.
 *
 * Normally TWO requests - the tag list and the deployment branches - because
 * the naming convention answers "which tag is on which branch" for free:
 *
 *  - QA / UAT: a tag is cut FROM the branch its prefix names (`stage/...`,
 *    `airastra/...`), so the newest tag of a prefix is what that branch
 *    carries.
 *  - Live: prod is fast-forwarded from UAT, so while a client's two heads are
 *    the same commit Live carries exactly what UAT does.
 *
 * Only a client whose prod head has DIVERGED from its UAT head (a hotfix on
 * prod, or a UAT change not yet promoted) costs merge_base requests - usually
 * one, walking that client's tags newest first.
 */
export const fetchGitReleaseFeed = async () => {
  const base = projectApiBase();
  const branchesUrl = new URL(`${base}/repository/branches`);
  branchesUrl.searchParams.set('search', '^deployment-');

  const [tags, branches] = await Promise.all([
    getAllPages(GIT_TAGS_URL),
    getAllPages(branchesUrl.toString())
  ]);

  const tagsByKey = new Map();
  for (const tag of sortByNewest(tags)) {
    const key = stakeholderKey(releaseNamespace(tag));
    if (!tagsByKey.has(key)) tagsByKey.set(key, []);
    tagsByKey.get(key).push(tag);
  }
  const newestQaTag = sortByNewest(
    [...tagsByKey.entries()]
      .filter(([key]) => isQaTagKey(key))
      .map(([, list]) => list[0])
  )[0];

  const pipeline = branches
    .map((branch) => ({ branch, parsed: parseDeploymentBranch(branch?.name) }))
    .filter(({ parsed }) => parsed);

  const uatHeads = new Map(
    pipeline
      .filter(({ parsed }) => parsed.environment === ENVIRONMENT.UAT)
      .map(({ branch, parsed }) => [
        stakeholderKey(parsed.slug),
        branch?.commit?.id
      ])
  );

  const deployments = await Promise.all(
    pipeline.map(async ({ branch, parsed }) => {
      const headSha = branch?.commit?.id ?? null;
      const entry = {
        environment: parsed.environment,
        branch: branch.name,
        commitId: headSha,
        committedDate: branch?.commit?.committed_date ?? null
      };

      if (parsed.environment === ENVIRONMENT.QA) {
        return { ...entry, tagName: tagNameOf(newestQaTag) };
      }

      const key = stakeholderKey(parsed.slug);
      const candidates = tagsByKey.get(key) ?? [];
      const newest = candidates[0];

      if (
        parsed.environment === ENVIRONMENT.UAT ||
        (headSha && headSha === uatHeads.get(key))
      ) {
        return { ...entry, tagName: tagNameOf(newest) };
      }

      const running = await findRunningTag(base, candidates, headSha);
      return { ...entry, tagName: tagNameOf(running) };
    })
  );

  return { data: tags, deployments };
};
