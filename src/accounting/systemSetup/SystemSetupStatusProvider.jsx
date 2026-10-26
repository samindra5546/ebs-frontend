// --- third-party packages ---
import { createContext, useCallback, useContext, useMemo, useRef } from 'react';
import { useQueries, useQuery } from '@tanstack/react-query';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import accountingAxiosInstance from '@accounting/utils/accountingAxiosInstance';

// --- local ---
import {
  getEnabledSteps,
  resolveDimensionMapping,
  resolveSetupSteps,
  SETUP_STEP_STATUS,
  summarizeSetupSteps,
  validateSetupConfig
} from './setupStatusResolver';
import { SYSTEM_SETUP_CONFIG } from './systemSetupConfig';

// ============================================================
// System setup status - ONE model for the whole app
// ============================================================
// Mounted once in AuthorizedOutlet, above every module outlet and outside the
// per-route keyed wrapper, so it survives navigation and the requests run once
// per session (plus deliberate refreshes) rather than once per page. The
// status page and the global warning both read this context, which is what
// guarantees they never disagree.
//
// It sits under the ROOT QueryClientProvider (securityQueryClient), not
// accountingQueryClient: AuthorizedOutlet is above AccountingAdminOutlet.
// Nothing else shares these query keys, so the split cache is harmless.
// ============================================================

if (import.meta.env.DEV) {
  const problems = validateSetupConfig(SYSTEM_SETUP_CONFIG);
  if (problems.length) console.warn('[systemSetupConfig]', problems);
}

const QUERY_KEY = 'system-setup-status';

// Empty since 2026-10-06: every step reads the one StatusAndData response, so
// useQueries below runs nothing. Kept for a future step CommonSetup lacks.
const PROBE_STEPS = getEnabledSteps(SYSTEM_SETUP_CONFIG).filter(
  (step) => step?.source?.type === 'probe'
);

const QUERY_OPTIONS = {
  retry: false,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  // Refreshed deliberately (see `refresh`), never by React Query on its own.
  staleTime: Infinity
};

/**
 * Deliberately NOT accounting's useGET: that hook opens a SweetAlert on any
 * 403, and these requests run on every page for every user - a probe a role
 * cannot read would pop an error dialog on each navigation. A failure here
 * only ever turns the step "unverified".
 *
 * The trailing `?` is stripped because some endpoint constants carry one for
 * callers that concatenate their own query string (GetAllFiscalYear).
 */
const fetchQuietly = async (endpoint, params, signal) => {
  const { data } = await accountingAxiosInstance.get(
    String(endpoint).replace(/\?$/, ''),
    { params, signal }
  );
  return data;
};

// `updatedAt` of whichever of a query's data/error landed last.
const settledAt = (query) =>
  Math.max(query?.dataUpdatedAt ?? 0, query?.errorUpdatedAt ?? 0);

const SystemSetupStatusContext = createContext(null);

const SystemSetupStatusProvider = ({ children }) => {
  // StatusAndData rather than Status: the frontend rules need the saved
  // values (company mandatory fields, parent GL length), and the status page
  // shows them - one request covers both, so the two can't drift.
  const statusQuery = useQuery({
    queryKey: [QUERY_KEY, 'status-and-data'],
    queryFn: ({ signal }) =>
      fetchQuietly(API.CommonSetupStatusAndData, undefined, signal),
    ...QUERY_OPTIONS
  });

  const probeQueries = useQueries({
    queries: PROBE_STEPS.map((step) => ({
      queryKey: [QUERY_KEY, 'probe', step.key, step.source.params],
      queryFn: ({ signal }) =>
        fetchQuietly(step.source.endpoint, step.source.params, signal),
      ...QUERY_OPTIONS
    }))
  });

  const queries = [statusQuery, ...probeQueries];

  // useQueries hands back a new array every render; key the memo on what
  // actually changes instead.
  const queriesStamp = queries
    .map((query) => `${query.status}:${settledAt(query)}`)
    .join('|');

  const steps = useMemo(
    () =>
      resolveSetupSteps({
        config: SYSTEM_SETUP_CONFIG,
        statusQuery,
        probeResults: Object.fromEntries(
          PROBE_STEPS.map((step, index) => [step.key, probeQueries[index]])
        )
      }),
    [queriesStamp]
  );

  const summary = useMemo(() => summarizeSetupSteps(steps), [steps]);

  // Not a step: whether dimension items cascade parent -> child or render
  // flat. Read by useCompanyDimensions on every dimension screen.
  const dimensionMapping = useMemo(
    () => resolveDimensionMapping(statusQuery),
    [queriesStamp]
  );

  const isFetching = queries.some((query) => query.isFetching);
  const lastSettledAt = Math.max(...queries.map(settledAt));

  // Stable identity, always calling the latest refetchers.
  const refetchersRef = useRef([]);
  refetchersRef.current = queries.map((query) => query.refetch);
  const refresh = useCallback(
    () =>
      Promise.allSettled(refetchersRef.current.map((refetch) => refetch())),
    []
  );

  const value = useMemo(
    () => ({
      config: SYSTEM_SETUP_CONFIG,
      steps,
      summary,
      isLedgerInUse: Boolean(statusQuery.data?.data?.isLedgerInUse),
      // { isKnown, isLinked } - see resolveDimensionMapping.
      dimensionMapping,
      // Every query has answered at least once (data or error).
      isResolved: !steps.some(
        (step) => step.status === SETUP_STEP_STATUS.LOADING
      ),
      isFetching,
      // The CommonSetup request itself failed and nothing was ever loaded.
      isStatusError: statusQuery.isError && statusQuery.data === undefined,
      lastSettledAt,
      refresh
    }),
    [steps, summary, dimensionMapping, isFetching, lastSettledAt, refresh]
  );

  return (
    <SystemSetupStatusContext.Provider value={value}>
      {children}
    </SystemSetupStatusContext.Provider>
  );
};

export const useSystemSetupStatus = () => {
  const context = useContext(SystemSetupStatusContext);
  if (!context) {
    throw new Error(
      'useSystemSetupStatus must be used inside SystemSetupStatusProvider (mounted in AuthorizedOutlet).'
    );
  }
  return context;
};

export default SystemSetupStatusProvider;
