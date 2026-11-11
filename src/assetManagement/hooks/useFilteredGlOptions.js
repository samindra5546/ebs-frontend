// --- third-party packages ---
import { useEffect, useMemo } from 'react';
import { toast } from 'react-toastify';

// --- @assetManagement module ---
import {
  glNameCode,
  matchesGlFilter,
  withSavedGl
} from '@assetManagement/Utils/glAccountFilters';

// --- other modules ---
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import useAccountingGET from '@accounting/hooks/use-get.hook';
import { isConsolidatedBranch } from '@accounting/utils/constants';
import { useUserContext } from '@/context/UserProvider';

export const NO_CONSOLIDATE_BRANCH_MESSAGE =
  'Consolidate branch not found for this user';

/**
 * @param filtersByKey  { key: glFilter } - one option list per key
 * @param options.consolidateBranchOnly  when true the list is requested for
 *   the user's consolidate branch (`branchIds=<id>&getAll=false`) instead of
 *   `getAll=true`. The id comes from GetUserInfobyToken's `userBranches`; with
 *   none, nothing is fetched and an error toast is shown.
 */
const useFilteredGlOptions = (filtersByKey, options = {}) => {
  const { consolidateBranchOnly = false } = options;
  const { userData } = useUserContext();

  const consolidateBranchId = useMemo(
    () =>
      userData?.userBranches?.find((b) => isConsolidatedBranch(b))?.branchId ??
      null,
    [userData?.userBranches]
  );

  const missingConsolidateBranch =
    consolidateBranchOnly && Boolean(userData?.id) && !consolidateBranchId;

  useEffect(() => {
    if (missingConsolidateBranch)
      // Same look as notifyError; the fixed toastId drops a duplicate
      // (StrictMode double effect, remount) while the first is on screen.
      toast.error(NO_CONSOLIDATE_BRANCH_MESSAGE, {
        toastId: 'consolidate-branch-missing',
        position: 'top-right',
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: false
      });
  }, [missingConsolidateBranch]);

  const url = consolidateBranchOnly
    ? `${ACCOUNTING_API.GlCode}?branchIds=${consolidateBranchId}&getAll=false&isActive=true`
    : `${ACCOUNTING_API.GlCode}?getAll=true&isActive=true`;

  const { data, isLoading, isError } = useAccountingGET(
    url,
    null,
    consolidateBranchOnly ? Boolean(consolidateBranchId) : true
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

  return {
    glOptions,
    getOptions,
    isLoading,
    isError: isError || missingConsolidateBranch
  };
};

export default useFilteredGlOptions;
