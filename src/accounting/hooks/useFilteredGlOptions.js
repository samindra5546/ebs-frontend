// --- third-party packages ---
import { useMemo } from 'react';

// --- @assetManagement module ---
import {
  glNameCode,
  matchesGlFilter,
  withSavedGl
} from '@assetManagement/Utils/glAccountFilters';

// --- other modules ---
import useAccountingGET from '@accounting/hooks/use-get.hook';

// `branchCode` is optional (e.g. '000'). When passed, only GLs whose account
// number starts with that branch segment are offered; when omitted, nothing is
// filtered by branch, so existing callers behave exactly as before.
//
// `endpoint` is a full request URL (path + query). There is no default list:
// the caller always supplies the endpoint to fetch from.
//
// `enabled` (default true) gates the request, for callers whose URL is not
const useFilteredGlOptions = (
  filtersByKey,
  branchCode,
  endpoint,
  enabled = true
) => {
  const { data, isLoading, isError } = useAccountingGET(
    endpoint,
    null,
    enabled
  );

  const glOptions = useMemo(
    () =>
      (Array.isArray(data?.data) ? data.data : [])
        .filter(
          (gl) =>
            !branchCode || String(gl.accountNo ?? '').startsWith(branchCode)
        )
        .map((gl) => ({
          ...gl,
          displayLabel: glNameCode(gl.accName, gl.accountNo)
        })),
    [data, branchCode]
  );

  const optionsByKey = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(filtersByKey).map(([key, filter]) => [
          key,
          glOptions.filter((gl) => matchesGlFilter(gl, filter))
        ])
      ),
    [glOptions, filtersByKey]
  );

  const getOptions = (key, savedGlId) =>
    withSavedGl(optionsByKey[key] ?? [], glOptions, savedGlId);

  return { glOptions, getOptions, isLoading, isError };
};

export default useFilteredGlOptions;
