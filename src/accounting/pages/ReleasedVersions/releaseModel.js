// --- third-party packages ---
import moment from 'moment';

// --- local ---
import { extractSections } from './markdown';
import {
  isMergeCommit,
  releaseDate,
  releaseNamespace,
  releaseVersionLabel,
  sortByNewest
} from './releaseHelpers';

/**
 * Turns the raw release feed into what the pages render.
 *
 * Environments ARE branches - nothing is tracked by hand:
 *
 *   deployment-stage            QA, one branch shared by every stakeholder.
 *                               All dev work lands here first.
 *   deployment-uat/<client>     that client's UAT. ONE PER STAKEHOLDER, so the
 *                               UAT branches are the stakeholder list.
 *   deployment-prod/<client>    that client's Live (not every client has one).
 *
 * Which branch a tag was cut from is not recorded anywhere in git or in
 * GitLab's API ("Create from" only resolves a commit), so the tag NAME carries
 * it - the naming convention this page relies on:
 *
 *   stage/v1.6.0     cut from deployment-stage         -> a QA version
 *   airastra/v1.1.0  cut from deployment-uat/air-astra -> that client's release
 *
 * Feed shape - identical from the backend and from the dev-only GitLab source,
 * which is the reference implementation of it (gitlabReleaseFeed.js):
 *
 *   {
 *     data: [ <GitLab tag>, ... ],          // unchanged from the original page
 *     deployments: [                         // OPTIONAL - absent = "not reported"
 *       {
 *         environment: 'qa' | 'uat' | 'live',
 *         branch: 'deployment-uat/air-astra',
 *         commitId: '<branch head sha>',
 *         committedDate: '<branch head commit date>',
 *         tagName: 'airastra/v1.1.0' | null  // the tagged version it carries
 *       }
 *     ]
 *   }
 */

export const ENVIRONMENT = { QA: 'qa', UAT: 'uat', LIVE: 'live' };

export const ENVIRONMENT_LABEL = {
  [ENVIRONMENT.QA]: 'QA',
  [ENVIRONMENT.UAT]: 'UAT',
  [ENVIRONMENT.LIVE]: 'Live'
};

export const QA_BRANCH = 'deployment-stage';

/** Tag prefixes that mean "cut from deployment-stage". */
const QA_TAG_KEYS = ['stage', 'qa'];

/** `deployment-uat/<client>` -> UAT, `deployment-prod/<client>` -> Live. */
const BRANCH_ENVIRONMENT = { uat: ENVIRONMENT.UAT, prod: ENVIRONMENT.LIVE };
const DEPLOYMENT_BRANCH = /^deployment-(uat|prod)\/(.+)$/i;

/**
 * The environment a branch deploys to. Anything else under `deployment-`
 * (`deployment-dev`, `deployment-demo`, the legacy shared `deployment-UAT`)
 * is not part of the client pipeline and returns null.
 */
export const parseDeploymentBranch = (branch) => {
  if ((branch ?? '').toLowerCase() === QA_BRANCH) {
    return { environment: ENVIRONMENT.QA, slug: null };
  }

  const match = (branch ?? '').match(DEPLOYMENT_BRANCH);
  return match
    ? {
        environment: BRANCH_ENVIRONMENT[match[1].toLowerCase()],
        slug: match[2]
      }
    : null;
};

/**
 * One key per stakeholder across tags and branches, which do not spell it the
 * same way: the tag `airastra/v1.1.0` and the branch `deployment-uat/air-astra`
 * are the same client. Lower-cased with every separator dropped.
 */
export const stakeholderKey = (value) =>
  (value ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');

export const isQaTagKey = (key) => QA_TAG_KEYS.includes(key);

const ACRONYMS = ['usb'];

const capitalize = (word) => word.charAt(0).toUpperCase() + word.slice(1);

/**
 * One word of a slug. Branch names are not consistent about splitting the
 * company prefix off (`usb-air` but `usbleather`), so a word that STARTS with
 * a known acronym is split too: `usbleather` -> "USB Leather".
 */
const labelWord = (word) => {
  const acronym = ACRONYMS.find((a) => word.toLowerCase().startsWith(a));
  if (!acronym) return capitalize(word);

  const rest = word.slice(acronym.length);
  return rest
    ? `${acronym.toUpperCase()} ${capitalize(rest)}`
    : acronym.toUpperCase();
};

/** `air-astra` -> "Air Astra", `usb-air` -> "USB Air". */
export const stakeholderLabel = (slug) =>
  (slug ?? '')
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map(labelWord)
    .join(' ') || 'Other releases';

export const STAKEHOLDER_STATUS = {
  AWAITING_LIVE: 'awaiting-live',
  LIVE_LATEST: 'live-latest',
  UAT_ONLY: 'uat-only',
  UNTAGGED: 'untagged',
  NOT_REPORTED: 'not-reported'
};

const normalizeRelease = (tag) => {
  const namespace = releaseNamespace(tag);
  const commit = tag?.commit ?? {};
  const key = stakeholderKey(namespace);

  return {
    tagName: tag?.release?.tag_name || tag?.name || '',
    version: releaseVersionLabel(tag),
    namespace,
    stakeholderKey: key,
    isQa: isQaTagKey(key),
    date: releaseDate(tag),
    author: commit.author_name ?? null,
    isProtected: Boolean(tag?.protected),
    notes: tag?.release?.description ?? '',
    sections: extractSections(tag?.release?.description ?? ''),
    commit: {
      id: commit.id ?? tag?.target ?? null,
      shortId: commit.short_id ?? null,
      title: commit.title ?? '',
      webUrl: commit.web_url ?? null,
      isMerge: isMergeCommit(commit)
    }
  };
};

/**
 * One environment of one stream. `release` is only ever one of the stream's
 * OWN tags - `demo_v1.1` may be reachable from every branch, but it is not
 * what any client runs.
 */
const toEnvironment = (deployment, ownReleases, releaseByTag) => {
  const candidate = releaseByTag.get(deployment?.tagName);
  const release =
    candidate && ownReleases.includes(candidate) ? candidate : null;
  const commitId = deployment?.commitId ?? null;

  return {
    branch: deployment?.branch ?? null,
    commitId,
    updatedAt: deployment?.committedDate ?? null,
    release,
    // The branch moved on after its tag: code deployed that nobody tagged.
    hasUntaggedChanges: Boolean(
      release && commitId && release.commit.id && commitId !== release.commit.id
    )
  };
};

const statusFor = (row, isEnvironmentReported) => {
  if (!row.latest) return STAKEHOLDER_STATUS.UNTAGGED;
  if (!isEnvironmentReported) return STAKEHOLDER_STATUS.NOT_REPORTED;
  if (!row.environments.live) return STAKEHOLDER_STATUS.UAT_ONLY;
  return row.environments.live.release?.tagName === row.latest.tagName
    ? STAKEHOLDER_STATUS.LIVE_LATEST
    : STAKEHOLDER_STATUS.AWAITING_LIVE;
};

/**
 * How many tagged versions Live is behind: 0 on the newest, the full count
 * when it runs no tagged version at all.
 */
const liveVersionsBehind = (row) => {
  const running = row.environments.live?.release;
  const index = running
    ? row.releases.findIndex((release) => release.tagName === running.tagName)
    : -1;
  return index < 0 ? row.releases.length : index;
};

const newRow = (key, slug) => ({
  key,
  label: stakeholderLabel(slug),
  releases: [],
  environments: { uat: null, live: null }
});

/**
 * Stakeholders = the `deployment-uat/*` branches, exactly - one per client.
 * Without deployment data (the backend has not been extended yet) they fall
 * back to the tag prefixes, so the release history still shows.
 */
const buildRows = (clientReleases, deployments, releaseByTag) => {
  const rows = new Map();
  const isReported = Array.isArray(deployments);

  if (isReported) {
    for (const deployment of deployments) {
      const parsed = parseDeploymentBranch(deployment?.branch);
      if (parsed?.environment === ENVIRONMENT.UAT) {
        const key = stakeholderKey(parsed.slug);
        rows.set(key, newRow(key, parsed.slug));
      }
    }
  } else {
    for (const release of clientReleases) {
      if (!rows.has(release.stakeholderKey)) {
        rows.set(
          release.stakeholderKey,
          newRow(release.stakeholderKey, release.namespace)
        );
      }
    }
  }

  const unmatchedTags = [];
  for (const release of clientReleases) {
    const row = rows.get(release.stakeholderKey);
    if (row) row.releases.push(release);
    else unmatchedTags.push(release);
  }

  const unmatchedBranches = [];
  for (const deployment of deployments ?? []) {
    const parsed = parseDeploymentBranch(deployment?.branch);
    if (!parsed || parsed.environment === ENVIRONMENT.QA) continue;

    const row = rows.get(stakeholderKey(parsed.slug));
    if (!row) {
      unmatchedBranches.push(deployment.branch);
      continue;
    }
    row.environments[parsed.environment] = toEnvironment(
      deployment,
      row.releases,
      releaseByTag
    );
  }

  return { rows: [...rows.values()], unmatchedTags, unmatchedBranches };
};

export const buildReleaseDashboard = ({ tags, deployments } = {}) => {
  const releases = sortByNewest(tags ?? []).map(normalizeRelease);
  const isEnvironmentReported = Array.isArray(deployments);
  const releaseByTag = new Map(releases.map((r) => [r.tagName, r]));

  const qaReleases = releases.filter((release) => release.isQa);
  const clientReleases = releases.filter((release) => !release.isQa);

  const { rows, unmatchedTags, unmatchedBranches } = buildRows(
    clientReleases,
    deployments,
    releaseByTag
  );

  const stakeholders = rows.map((row) => {
    const enriched = { ...row, latest: row.releases[0] ?? null };
    enriched.status = statusFor(enriched, isEnvironmentReported);
    enriched.liveBehind = liveVersionsBehind(enriched);
    return enriched;
  });

  // Most recently released first - the stream someone is working on is nearly
  // always the one they came to look at. Untagged rows sink, alphabetically.
  stakeholders.sort((a, b) => {
    const da = new Date(a.latest?.date ?? 0).getTime();
    const db = new Date(b.latest?.date ?? 0).getTime();
    return db - da || a.label.localeCompare(b.label);
  });

  const qaDeployment = (deployments ?? []).find(
    (d) => parseDeploymentBranch(d?.branch)?.environment === ENVIRONMENT.QA
  );
  const qa = {
    key: 'qa',
    label: 'QA',
    releases: qaReleases,
    latest: qaReleases[0] ?? null,
    environments: {
      qa: qaDeployment
        ? toEnvironment(qaDeployment, qaReleases, releaseByTag)
        : null
    }
  };

  return {
    releases,
    stakeholders,
    qa,
    unmatchedTags,
    unmatchedBranches,
    isEnvironmentReported,
    summary: summarize(stakeholders, releases)
  };
};

/** The stream a release belongs to: QA, its stakeholder, or none. */
export const streamForRelease = (dashboard, release) => {
  if (!release) return null;
  if (release.isQa) return dashboard.qa;
  return (
    dashboard.stakeholders.find((row) => row.key === release.stakeholderKey) ??
    null
  );
};

const countBy = (rows, status) =>
  rows.filter((row) => row.status === status).length;

const summarize = (rows, releases) => {
  const since = moment().subtract(30, 'days');
  const tagged = rows.filter((row) => row.latest);
  const taggedWithLive = tagged.filter((row) => row.environments.live);

  return {
    stakeholderCount: rows.length,
    liveEnvironmentCount: rows.filter((row) => row.environments.live).length,
    taggedStakeholderCount: tagged.length,
    releaseCount: releases.length,
    recentReleaseCount: releases.filter(
      (release) => release.date && moment(release.date).isAfter(since)
    ).length,
    statusCounts: Object.fromEntries(
      Object.values(STAKEHOLDER_STATUS).map((status) => [
        status,
        countBy(rows, status)
      ])
    ),
    liveOnLatest: {
      count: taggedWithLive.filter((row) => row.liveBehind === 0).length,
      total: taggedWithLive.length
    }
  };
};

/**
 * Versions tagged per calendar month, oldest -> newest, zero-filled so a quiet
 * month reads as a gap rather than disappearing from the axis.
 */
export const monthlyActivity = (releases, months = 6) => {
  const buckets = Array.from({ length: months }, (_, i) => {
    const month = moment()
      .startOf('month')
      .subtract(months - 1 - i, 'months');
    return {
      key: month.format('YYYY-MM'),
      label: month.format('MMM YY'),
      fullLabel: month.format('MMMM YYYY'),
      count: 0,
      tags: []
    };
  });
  const byKey = new Map(buckets.map((bucket) => [bucket.key, bucket]));

  for (const release of releases ?? []) {
    if (!release.date) continue;
    const bucket = byKey.get(moment(release.date).format('YYYY-MM'));
    if (bucket) {
      bucket.count += 1;
      bucket.tags.push(release.tagName);
    }
  }

  return buckets;
};

/**
 * Where ONE release stands in an environment of its stream, for the details
 * page: running there now, superseded there by a newer version, or not there
 * yet.
 */
export const RELEASE_ENV_STATE = {
  CURRENT: 'current',
  SUPERSEDED: 'superseded',
  PENDING: 'pending',
  NO_ENVIRONMENT: 'no-environment',
  NOT_REPORTED: 'not-reported'
};

export const releaseEnvironmentState = (
  stream,
  release,
  environment,
  isEnvironmentReported
) => {
  if (!isEnvironmentReported) return { state: RELEASE_ENV_STATE.NOT_REPORTED };

  const deployment = stream?.environments?.[environment];
  if (!deployment) return { state: RELEASE_ENV_STATE.NO_ENVIRONMENT };

  const running = deployment.release;
  if (running?.tagName === release.tagName) {
    return { state: RELEASE_ENV_STATE.CURRENT, running };
  }

  const runningIndex = running
    ? stream.releases.findIndex((r) => r.tagName === running.tagName)
    : -1;
  const thisIndex = stream.releases.findIndex(
    (r) => r.tagName === release.tagName
  );

  // Lower index = newer (releases are newest first).
  return runningIndex >= 0 && runningIndex < thisIndex
    ? { state: RELEASE_ENV_STATE.SUPERSEDED, running }
    : { state: RELEASE_ENV_STATE.PENDING, running };
};
