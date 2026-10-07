// --- local ---
import { parseDeploymentBranch, stakeholderKey } from './releaseModel';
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

/**
 * The release feed, in the same shape the backend is asked to return (see
 * releaseModel.js): `{ data: tags, deployments: [...] }`.
 */
export const fetchGitReleaseFeed = async () => {
  const base = projectApiBase();
  const branchesUrl = new URL(`${base}/repository/branches`);
  branchesUrl.searchParams.set('search', '^deployment-');

  const [tags, branches] = await Promise.all([
    getAllPages(GIT_TAGS_URL),
    getAllPages(branchesUrl.toString())
  ]);

  const tagsByStakeholder = new Map();
  for (const tag of sortByNewest(tags)) {
    const key = stakeholderKey(releaseNamespace(tag));
    if (!tagsByStakeholder.has(key)) tagsByStakeholder.set(key, []);
    tagsByStakeholder.get(key).push(tag);
  }

  // UAT and prod usually point at the same commit (prod is fast-forwarded
  // from UAT), so the lookup is shared per stakeholder + head.
  const lookups = new Map();

  const deployments = await Promise.all(
    branches
      .map((branch) => ({
        branch,
        parsed: parseDeploymentBranch(branch?.name)
      }))
      .filter(({ parsed }) => parsed)
      .map(async ({ branch, parsed }) => {
        const key = stakeholderKey(parsed.slug);
        const headSha = branch?.commit?.id;
        const lookupKey = `${key}@${headSha}`;

        if (!lookups.has(lookupKey)) {
          lookups.set(
            lookupKey,
            findRunningTag(base, tagsByStakeholder.get(key) ?? [], headSha)
          );
        }
        const running = await lookups.get(lookupKey);

        return {
          environment: parsed.environment,
          branch: branch.name,
          commitId: headSha ?? null,
          tagName: running?.release?.tag_name || running?.name || null
        };
      })
  );

  return { data: tags, deployments };
};
