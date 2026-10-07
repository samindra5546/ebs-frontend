// --- third-party packages ---
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import useGET from '@accounting/hooks/use-get.hook';

// --- local ---
import { fetchGitReleaseFeed, GIT_API_ENABLED } from './gitlabReleaseFeed';
import { buildReleaseDashboard } from './releaseModel';

// The dashboard and the details page read the same feed. Keeping it fresh for
// a few minutes means moving between them never refetches - which matters on
// the GitLab path, where one load is a few dozen requests.
const STALE_MS = 5 * 60 * 1000;

/**
 * The release dashboard model, from whichever source is active: GitLab
 * directly in local development, GetReleasedVersions everywhere else. Both
 * hooks are always declared - hooks cannot be called conditionally - and
 * exactly one is ever enabled.
 */
const useReleaseData = (enabled) => {
  const git = useQuery({
    queryKey: ['released-versions', 'gitlab'],
    queryFn: fetchGitReleaseFeed,
    enabled: enabled && GIT_API_ENABLED,
    refetchOnWindowFocus: false,
    staleTime: STALE_MS
  });

  const backend = useGET(
    API.GetReleasedVersions,
    null,
    enabled && !GIT_API_ENABLED,
    false,
    { staleTime: STALE_MS }
  );

  const source = GIT_API_ENABLED ? git : backend;
  const feed = source.data;

  const dashboard = useMemo(
    () =>
      buildReleaseDashboard({
        tags: feed?.data ?? [],
        deployments: feed?.deployments
      }),
    [feed]
  );

  return {
    dashboard,
    // isFetching, not isLoading: React Query v4 keeps isLoading true forever
    // on a disabled query, which would strand a user without view permission
    // in a spinner. A background refresh keeps the current data on screen.
    isLoading: source.isFetching && !feed,
    isRefreshing: source.isFetching && Boolean(feed),
    isError: source.isError && !feed,
    error: source.error,
    refetch: source.refetch
  };
};

export default useReleaseData;
