// --- third-party packages ---
import { useQuery } from '@tanstack/react-query';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';

// --- local ---
import reconciliationAxiosInstance from '../Utils/reconciliationAxiosInstance';

/**
 * Some of a run's lines, by id - `POST BankReconciliationRun/LinesByIds`
 * with exactly `{ runId, ids }` (Swagger: both required, `additionalProperties:
 * false`). A read sent as a POST, so it is a query here, not a mutation: it
 * loads on mount and can be refetched.
 *
 * Its answer is not documented (2026-10-12); `lines` reads `data` as the
 * array of `Lines` rows, or as a page whose `data` is that array.
 *
 * `cacheTime: 0` - dropped as soon as the caller unmounts (the match modal
 * closes), nothing to keep fresh after that.
 */
const useRunLinesByIds = (runId, ids = [], enabled = true) => {
  const { data, isFetching, isError, refetch } = useQuery({
    queryKey: [API.BANK_RECON_RUN_LINES_BY_IDS, runId, ids],
    queryFn: async ({ signal }) => {
      const response = await reconciliationAxiosInstance.post(
        API.BANK_RECON_RUN_LINES_BY_IDS,
        { runId, ids },
        { signal }
      );
      return response.data;
    },
    enabled: enabled && Boolean(runId) && ids.length > 0,
    staleTime: 0,
    cacheTime: 0,
    refetchOnWindowFocus: false
  });

  const body = data?.data;
  const lines = Array.isArray(body)
    ? body
    : Array.isArray(body?.data)
      ? body.data
      : [];

  return { lines, hasAnswer: Boolean(data), isFetching, isError, refetch };
};

export default useRunLinesByIds;
