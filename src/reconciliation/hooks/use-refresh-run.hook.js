// --- third-party packages ---
import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';

/**
 * After a resolve, everything about a bank run is stale: its lines in every
 * bucket (cached with staleTime Infinity, so they would NEVER refetch on
 * their own), the open counts, and the run record - whose counts, `canSubmit`
 * and `blockedReason` the resolve just changed. Every one of those queries
 * carries the run id in its URL key, so one predicate catches them all.
 */
const useRefreshRun = (runId) => {
  const queryClient = useQueryClient();

  return useCallback(
    () =>
      queryClient.invalidateQueries({
        predicate: (query) =>
          Boolean(runId) &&
          typeof query.queryKey?.[0] === 'string' &&
          query.queryKey[0].includes(runId)
      }),
    [queryClient, runId]
  );
};

export default useRefreshRun;
