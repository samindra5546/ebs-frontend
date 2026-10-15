// --- third-party packages ---
import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';

/**
 * After a resolve, everything about a bank run is stale: its lines in every
 * bucket (cached with staleTime Infinity, so they would NEVER refetch on
 * their own), the open counts, and the run record - whose counts, `canSubmit`
 * and `submitBlockedReason` the resolve just changed. Every one of those queries
 * carries the run id in its URL key, so one predicate catches them all.
 *
 * Two more, added 2026-10-10 after a "That line has already been resolved."
 * 400 (a stale row clicked again):
 *  - `refetchType: 'all'` - EVERY bucket tab opened so far is refetched now,
 *    not only the one on screen. Merely invalidating the others left their
 *    cached rows - with live buttons - on screen while they refetched, the
 *    moment the user switched back to them.
 *  - The carried items, which are listed per bank ACCOUNT (no run id in the
 *    URL) and change when a line is carried forward (MarkAwaiting).
 *
 * Only queries that have fetched before are refreshed. A query that was only
 * ever DISABLED - e.g. `Lines?bucket=undefined` before the tabs load, or
 * `bucket=null` while the Summary tab is open - still sits in the cache, and
 * once nothing observes it React Query no longer counts it as disabled, so
 * `refetchType: 'all'` would send it (seen 2026-10-10).
 */
const useRefreshRun = (runId, bankAccountId) => {
  const queryClient = useQueryClient();

  return useCallback(
    () =>
      queryClient.invalidateQueries({
        predicate: (query) => {
          const key = query.queryKey?.[0];
          if (typeof key !== 'string') return false;
          const { dataUpdatedAt, errorUpdatedAt } = query.state;
          if (!dataUpdatedAt && !errorUpdatedAt) return false;
          if (runId && key.includes(runId)) return true;
          return (
            Boolean(bankAccountId) &&
            key.includes(API.BANK_RECON_RUN_CARRIED_ITEMS) &&
            key.includes(bankAccountId)
          );
        },
        refetchType: 'all'
      }),
    [queryClient, runId, bankAccountId]
  );
};

export default useRefreshRun;
