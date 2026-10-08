// --- third-party packages ---
import { useMemo } from 'react';

// --- @assetManagement module ---
import {
  glNameCode,
  matchesGlFilter,
  withSavedGl
} from '@assetManagement/Utils/glAccountFilters';

// --- other modules ---
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import useAccountingGET from '@accounting/hooks/use-get.hook';

const useFilteredGlOptions = (filtersByKey) => {
  const { data, isLoading, isError } = useAccountingGET(
    `${ACCOUNTING_API.GlCode}?getAll=true&isActive=true`,
    null,
    true
  );

  const glOptions = useMemo(
    () =>
      (Array.isArray(data?.data) ? data.data : []).map((gl) => ({
        ...gl,
        displayLabel: glNameCode(gl.accName, gl.accountNo)
      })),
    [data]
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
