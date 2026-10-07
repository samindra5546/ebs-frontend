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
 * Turns the raw release feed into what the dashboard renders: one row per
 * stakeholder (deployment stream), each with its tagged versions and what its
 * UAT and Live environments are currently running.
 *
 * Feed shape - identical from the backend and from the dev-only GitLab source,
 * which is the reference implementation of it (gitlabReleaseFeed.js):
 *
 *   {
 *     data: [ <GitLab tag>, ... ],          // unchanged from the original page
 *     deployments: [                         // OPTIONAL - absent = "not reported"
 *       {
 *         environment: 'uat' | 'live',
 *         branch: 'deployment-uat/air-astra',
 *         commitId: '<branch head sha>',
 *         tagName: 'airastra/v1.1.0' | null  // newest tag reachable from the head
 *       }
 *     ]
 *   }
 *
 * Environments are not stored anywhere: they ARE the branches. CI deploys
 * `deployment-uat/<client>` to that client's UAT and `deployment-prod/<client>`
 * to Live, and release tags are cut on the UAT branch and merged forward. So
 * "what is in UAT" is "the newest tag that is an ancestor of the UAT branch
 * head" - nothing for anyone to keep up to date by hand.
 *
 * "QA" is every tagged version: a tag is the release candidate QA signs off,
 * which is how the manager's tracking sheet already reads.
 */

export const ENVIRONMENT = { QA: 'qa', UAT: 'uat', LIVE: 'live' };

export const ENVIRONMENT_LABEL = {
  [ENVIRONMENT.QA]: 'QA',
  [ENVIRONMENT.UAT]: 'UAT',
  [ENVIRONMENT.LIVE]: 'Live'
};

/** `deployment-uat/<client>` -> UAT, `deployment-prod/<client>` -> Live. */
const BRANCH_ENVIRONMENT = { uat: ENVIRONMENT.UAT, prod: ENVIRONMENT.LIVE };
const DEPLOYMENT_BRANCH = /^deployment-(uat|prod)\/(.+)$/i;

export const parseDeploymentBranch = (branch) => {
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
  LIVE_LATEST: 'live-latest',
  AWAITING_LIVE: 'awaiting-live',
  AWAITING_UAT: 'awaiting-uat',
  QA_ONLY: 'qa-only',
  UNTAGGED: 'untagged',
  NOT_REPORTED: 'not-reported'
};

/** Bare tags (`v2.0`) collect under one key so nothing is dropped. */
const OTHER_RELEASES_KEY = '__other';

const normalizeRelease = (tag) => {
  const namespace = releaseNamespace(tag);
  const commit = tag?.commit ?? {};

  return {
    tagName: tag?.release?.tag_name || tag?.name || '',
    version: releaseVersionLabel(tag),
    namespace,
    stakeholderKey: stakeholderKey(namespace) || OTHER_RELEASES_KEY,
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

const statusFor = (stakeholder, isEnvironmentReported) => {
  const [latest] = stakeholder.releases;
  const { uat, live } = stakeholder.environments;

  if (!latest) return STAKEHOLDER_STATUS.UNTAGGED;
  if (!isEnvironmentReported) return STAKEHOLDER_STATUS.NOT_REPORTED;
  if (!uat && !live) return STAKEHOLDER_STATUS.QA_ONLY;
  if (live?.release?.tagName === latest.tagName) {
    return STAKEHOLDER_STATUS.LIVE_LATEST;
  }
  if (uat?.release?.tagName === latest.tagName) {
    return STAKEHOLDER_STATUS.AWAITING_LIVE;
  }
  return STAKEHOLDER_STATUS.AWAITING_UAT;
};

/**
 * How many tagged versions an environment is behind: 0 when it runs the
 * newest, the full count when it runs no tagged version at all.
 */
const versionsBehind = (stakeholder, environment) => {
  const running = stakeholder.environments[environment]?.release;
  if (!running) return stakeholder.releases.length;

  const index = stakeholder.releases.findIndex(
    (release) => release.tagName === running.tagName
  );
  return index < 0 ? stakeholder.releases.length : index;
};

const ensureStakeholder = (map, key, namespace) => {
  if (!map.has(key)) {
    map.set(key, {
      key,
      namespace,
      branchSlug: null,
      releases: [],
      environments: { uat: null, live: null }
    });
  }
  return map.get(key);
};

export const buildReleaseDashboard = ({ tags, deployments } = {}) => {
  const releases = sortByNewest(tags ?? []).map(normalizeRelease);
  const isEnvironmentReported = Array.isArray(deployments);
  const releaseByTag = new Map(releases.map((r) => [r.tagName, r]));
  const stakeholders = new Map();

  for (const release of releases) {
    ensureStakeholder(
      stakeholders,
      release.stakeholderKey,
      release.namespace
    ).releases.push(release);
  }

  for (const deployment of deployments ?? []) {
    const parsed = parseDeploymentBranch(deployment?.branch);
    const environment = deployment?.environment ?? parsed?.environment;
    if (!parsed || !environment) continue;

    const stakeholder = ensureStakeholder(
      stakeholders,
      stakeholderKey(parsed.slug),
      null
    );
    // The UAT branch spells the client the readable way (`air-astra`), so it
    // wins over the prod one and over the tag prefix for the label.
    if (environment === ENVIRONMENT.UAT || !stakeholder.branchSlug) {
      stakeholder.branchSlug = parsed.slug;
    }

    // Only this stakeholder's own tags can be its deployment - `demo_v1.1` is
    // reachable from every branch, but it is not what any client runs.
    const release = releaseByTag.get(deployment?.tagName) ?? null;
    stakeholder.environments[environment] = {
      branch: deployment.branch,
      release: release?.stakeholderKey === stakeholder.key ? release : null
    };
  }

  const rows = [...stakeholders.values()].map((stakeholder) => {
    const row = {
      ...stakeholder,
      label: stakeholderLabel(stakeholder.branchSlug ?? stakeholder.namespace),
      latest: stakeholder.releases[0] ?? null
    };
    row.status = statusFor(row, isEnvironmentReported);
    row.behind = {
      [ENVIRONMENT.UAT]: versionsBehind(row, ENVIRONMENT.UAT),
      [ENVIRONMENT.LIVE]: versionsBehind(row, ENVIRONMENT.LIVE)
    };
    return row;
  });

  // Most recently released first - the stream someone is working on is nearly
  // always the one they came to look at. Rows with no tag sink to the bottom.
  rows.sort((a, b) => {
    const da = new Date(a.latest?.date ?? 0).getTime();
    const db = new Date(b.latest?.date ?? 0).getTime();
    return db - da || a.label.localeCompare(b.label);
  });

  return {
    releases,
    stakeholders: rows,
    isEnvironmentReported,
    summary: summarize(rows, releases)
  };
};

const countBy = (rows, status) =>
  rows.filter((row) => row.status === status).length;

/** Coverage of the newest version in one environment, for the meters. */
const rollout = (rows, environment) => {
  const eligible = rows.filter(
    (row) => row.latest && row.environments[environment]
  );
  return {
    total: eligible.length,
    onLatest: eligible.filter((row) => row.behind[environment] === 0).length
  };
};

const summarize = (rows, releases) => {
  const since = moment().subtract(30, 'days');

  return {
    stakeholderCount: rows.length,
    taggedStakeholderCount: rows.filter((row) => row.latest).length,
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
    rollout: {
      [ENVIRONMENT.UAT]: rollout(rows, ENVIRONMENT.UAT),
      [ENVIRONMENT.LIVE]: rollout(rows, ENVIRONMENT.LIVE)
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
 * Where ONE release stands in an environment, for the details page:
 * running there now, superseded there by a newer version, or not there yet.
 */
export const RELEASE_ENV_STATE = {
  CURRENT: 'current',
  SUPERSEDED: 'superseded',
  PENDING: 'pending',
  NO_ENVIRONMENT: 'no-environment',
  NOT_REPORTED: 'not-reported'
};

export const releaseEnvironmentState = (
  stakeholder,
  release,
  environment,
  isEnvironmentReported
) => {
  if (!isEnvironmentReported) return { state: RELEASE_ENV_STATE.NOT_REPORTED };

  const deployment = stakeholder?.environments?.[environment];
  if (!deployment) return { state: RELEASE_ENV_STATE.NO_ENVIRONMENT };

  const running = deployment.release;
  if (running?.tagName === release.tagName) {
    return { state: RELEASE_ENV_STATE.CURRENT, running };
  }

  const releases = stakeholder.releases;
  const runningIndex = running
    ? releases.findIndex((r) => r.tagName === running.tagName)
    : -1;
  const thisIndex = releases.findIndex((r) => r.tagName === release.tagName);

  // Lower index = newer (releases are newest first).
  return runningIndex >= 0 && runningIndex < thisIndex
    ? { state: RELEASE_ENV_STATE.SUPERSEDED, running }
    : { state: RELEASE_ENV_STATE.PENDING, running };
};
