// --- @accounting module ---
import { isConsolidatedBranch } from '@accounting/utils/constants';

// --- other modules ---
import { useUserContext } from '@/context/UserProvider';
import { getActiveBranch } from '@/utilities/localStorage';

const useBranches = () => {
  const { userData } = useUserContext();
  const operationalBranchesOnly =
    userData?.userBranches
      ?.filter((b) => b?.branchTypeName === 'OperationalBranch')
      ?.map((b) => ({
        label: b?.branchName,
        value: b?.branchId,
        branchCurrency: b?.currencyCode
      })) ?? [];

  const activeBranch = getActiveBranch();

  const isActiveBranchConsolidated = isConsolidatedBranch(activeBranch);

  return {
    operationalBranchesOnly,
    activeBranch,
    isActiveBranchConsolidated
  };
};

export default useBranches;
