import { useUserContext } from '../../context/UserProvider';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useMenuContext } from '../../context/MenuProvider';
import useGET from '../hooks/use-get.hook';
import { API } from '../api/endpoints';

const availableMultiBranchModules = ['Accounting', 'Requisition'];
const BranchContext = createContext();

const BranchProvider = ({ children }) => {
  const { userData } = useUserContext();
  const { moduleData, selectedModuleId } = useMenuContext() ?? {};
  const [activeBranch, setActiveBranch] = useState(null);

  const activeModule = moduleData?.filter(
    (mod) => mod?.id === selectedModuleId
  )[0]?.name;

  const normalize = (str = '') => str.toLowerCase().trim();

  const isMultiBranchModule = availableMultiBranchModules.some((module) =>
    normalize(activeModule).includes(normalize(module))
  );

  const {
    data: { data: availableUserBranches = [] } = {},
    loading: loadingUserBranches
  } = useGET(`${API.BRANCH_BY_USER_ID}?userId=${userData?.id}`);

  const getInitialBranch = (branches) => {
    const stored = JSON.parse(localStorage.getItem('activeBranch'));
    if (stored && branches.some((b) => b.branchId === stored.branchId)) {
      return stored;
    }
    return branches.find((b) => b.isDefault) || branches[0] || null;
  };

  useEffect(() => {
    if (!availableUserBranches?.length) return;
    const branch = getInitialBranch(availableUserBranches);
    setActiveBranch(branch);
    localStorage.setItem('activeBranch', JSON.stringify(branch));
  }, [availableUserBranches]);

  const switchBranch = (branch) => {
    setActiveBranch(branch);
    localStorage.setItem('activeBranch', JSON.stringify(branch));

    // show the animation here for 3 seconds
    window.location.reload();
  };

  const value = useMemo(
    () => ({
      branches: availableUserBranches ?? [],
      activeBranch,
      hasMultipleBranches: availableUserBranches?.length > 1,
      loadingUserBranches,
      isMultiBranchModule, //indicating selected module supports multi-branch
      switchBranch
    }),
    [availableUserBranches, loadingUserBranches, activeModule, activeBranch]
  );

  return (
    <BranchContext.Provider value={value}>{children}</BranchContext.Provider>
  );
};

export const useBranchContext = () => useContext(BranchContext);

export default BranchProvider;

