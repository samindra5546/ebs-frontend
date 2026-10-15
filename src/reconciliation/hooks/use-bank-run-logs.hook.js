// --- third-party packages ---
import { useMemo } from 'react';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useBankLineEnums from '@reconciliation/hooks/use-bank-line-enums.hook';
import useGET from '@reconciliation/hooks/use-get.hook';
import { normalizeRunLogs } from '@reconciliation/Utils/runLogs';

/**
 * A log is read when its modal opens and must show what happened up to that
 * moment - every resolve adds entries - so it is fetched fresh on every open
 * and never kept once closed.
 */
const LOG_QUERY_OPTIONS = { cacheTime: 0, refetchOnMount: 'always' };

/**
 * A run's activity log - or, with `runLineId`, one line's (user, 2026-10-15):
 * `GET BankReconciliationRun/{runId}/Logs[?runLineId=]`. Read-only, so it is
 * offered in every run status. Entries come back normalised (Utils/runLogs.js).
 */
const useBankRunLogs = ({ runId, runLineId, enabled = true }) => {
  const url = runId
    ? `${API.BANK_RECON_RUN_GET}/${runId}/Logs${runLineId ? `?runLineId=${runLineId}` : ''}`
    : null;

  const { data, isFetching, isError, error, refetch } = useGET(
    url,
    null,
    Boolean(url) && enabled,
    LOG_QUERY_OPTIONS
  );

  const { actionNames } = useBankLineEnums(Boolean(url) && enabled);

  const logs = useMemo(
    () => normalizeRunLogs(data, { actionNames }),
    [data, actionNames]
  );

  return {
    logs,
    loading: isFetching && !data,
    failed: isError,
    errorMessage: error?.message,
    retry: refetch
  };
};

export default useBankRunLogs;
