import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';

import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import Loading from '@accounting/components/common/Loading';
import useGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';

import ReleaseCard from './ReleaseCard';

import './releasedVersions.css';

import { groupByNamespace } from './releaseHelpers';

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

const GIT_API_ENABLED = Boolean(GIT_TAGS_URL && GIT_TOKEN);

/**
 * GitLab's own tags response - a bare array, where the backend wraps its
 * payload in `{ data: [...] }`. Same per-tag shape either way, which is why
 * ReleaseCard needs no branching.
 *
 * Deliberately plain `fetch`, not the app's axios instance: that one carries
 * the accounting base URL and attaches this app's auth headers, neither of
 * which belongs on a request to GitLab.
 */
const fetchGitTags = async () => {
  const response = await fetch(GIT_TAGS_URL, {
    headers: { 'PRIVATE-TOKEN': GIT_TOKEN }
  });

  if (!response.ok) {
    throw new Error(
      `GitLab returned ${response.status} for the tag list. Check VITE_PROJECT_REPO and VITE_GIT_TOKEN.`
    );
  }

  return response.json();
};

const { CONFIG_TITLE_TXT, RELEASED_VERSIONS_TXT } = BREADCRUMB_TEXT.config;

/**
 * Released Versions - the deployed release history, newest first.
 *
 * Read-only by design: the feed is repository tags and their release notes,
 * authored in GitLab, so there is nothing to create or edit here.
 */
const ReleasedVersions = () => {
  const { hasViewPermission } = useAccessPermission();

  // Both queries are always declared - hooks cannot be called conditionally -
  // and exactly one of them is ever enabled.
  const gitTags = useQuery(['released-versions', 'gitlab'], fetchGitTags, {
    enabled: hasViewPermission && GIT_API_ENABLED,
    refetchOnWindowFocus: false
  });

  // isFetching, not isLoading: React Query v4 keeps isLoading true forever on
  // a disabled query with nothing cached, which would strand the page in a
  // spinner for a user without view permission - or whenever the GitLab path
  // is the active one.
  const backend = useGET(
    API.GetReleasedVersions,
    null,
    hasViewPermission && !GIT_API_ENABLED
  );

  const isFetching = GIT_API_ENABLED ? gitTags.isFetching : backend.isFetching;
  const isError = GIT_API_ENABLED ? gitTags.isError : backend.isError;
  const error = GIT_API_ENABLED ? gitTags.error : backend.error;

  // Grouped by namespace, because tags here are per deployment stream - see
  // groupByNamespace. Sorting happens inside it rather than trusting either
  // source's order.
  const groups = useMemo(
    () =>
      groupByNamespace(
        GIT_API_ENABLED ? (gitTags.data ?? []) : (backend.data?.data ?? [])
      ),
    [gitTags.data, backend.data]
  );

  const releaseCount = groups.reduce((n, g) => n + g.releases.length, 0);

  if (!hasViewPermission) {
    return (
      <>
        <AccPageTitle
          activeMenu={RELEASED_VERSIONS_TXT}
          motherMenu={CONFIG_TITLE_TXT}
          pageContent={RELEASED_VERSIONS_TXT}
        />
        <UnauthorizedError />
      </>
    );
  }

  return (
    <>
      <AccPageTitle
        activeMenu={RELEASED_VERSIONS_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={RELEASED_VERSIONS_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-body">
              {isFetching && <Loading />}

              {!isFetching && isError && (
                <div className="text-center text-danger py-5">
                  {error?.message || 'Could not load the release history.'}
                </div>
              )}

              {!isFetching && !isError && releaseCount === 0 && (
                <div className="text-center text-muted py-5">
                  No released versions have been published yet.
                </div>
              )}

              {!isFetching &&
                !isError &&
                groups.map(({ namespace, releases }) => (
                  <div key={namespace ?? '__none'} className="release-group">
                    <div className="release-group__header">
                      <h6 className="release-group__name">
                        {namespace ?? 'Other releases'}
                      </h6>
                      <span className="release-group__count">
                        {releases.length}
                      </span>
                    </div>

                    {releases.map((tag, index) => (
                      <ReleaseCard
                        // `name` is the tag and is unique per repository; the
                        // index is only a fallback for a malformed row.
                        key={tag?.name ?? tag?.target ?? index}
                        tag={tag}
                        // Latest WITHIN its stream, not across all of them -
                        // two streams ship independently, so the newest
                        // usbleather release is still current even when some
                        // other stream shipped more recently.
                        isLatest={index === 0}
                      />
                    ))}
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ReleasedVersions;
