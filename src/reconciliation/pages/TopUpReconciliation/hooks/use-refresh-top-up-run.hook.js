// --- third-party packages ---
import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';

const RUN_KEYS = [
  API.TOPUP_RUN_LIST,
  API.TOPUP_RUN_TOPUP_CANDIDATES,
  API.TOPUP_RUN_BANK_CANDIDATES
];

const useRefreshTopUpRun = (runId) => {
  const queryClient = useQueryClient();

  return useCallback(
    () =>
      queryClient.invalidateQueries({
        predicate: (query) => {
          const key = query.queryKey?.[0];
          if (typeof key !== 'string') return false;
          return (
            (Boolean(runId) && key.includes(runId)) ||
            RUN_KEYS.some((prefix) => key.startsWith(prefix))
          );
        },
        refetchType: 'all'
      }),
    [queryClient, runId]
  );
};

export default useRefreshTopUpRun;
