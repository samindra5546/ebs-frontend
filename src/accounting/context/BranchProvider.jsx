import { useUserContext } from '../../context/UserProvider';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useMenuContext } from '../../context/MenuProvider';
import useGET from '../hooks/use-get.hook';
import { useQueryClient } from '@tanstack/react-query';
import { API } from '../api/endpoints';
import { decryptData, encryptData } from '../../utilities/encryptionUtils';
import { branchStore } from './branchStore';

export const B_KEY = '___TX21nrt__re43wqhbt__iifd';
const availableMultiBranchModules = ['Accounting', 'Requisition'];
const BranchContext = createContext();

const BranchProvider = ({ children }) => {
  const { userData } = useUserContext();
  const { moduleData, selectedModuleId } = useMenuContext() ?? {};
  const [activeBranch, setActiveBranch] = useState(null);
  const [showAnimation, setShowAnimation] = useState(false);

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
    const stored = decryptData(localStorage.getItem(B_KEY));
    if (stored && branches.some((b) => b.branchId === stored.branchId)) {
      return stored;
    }
    return branches.find((b) => b.isDefault) || branches[0] || null;
  };

  const queryClient = useQueryClient();

  useEffect(() => {
    if (activeBranch?.branchId) {
      branchStore.branchId = activeBranch.branchId;

      // 🔥 FORCE react-query to re-evaluate enabled + refetch
      queryClient.invalidateQueries([
        '/api/RoleWiseMenu/GetRoleWiseMenuPermission'
      ]);
    }
  }, [activeBranch?.branchId]);

  useEffect(() => {
    if (!availableUserBranches?.length) return;
    const branch = getInitialBranch(availableUserBranches);
    setActiveBranch(branch);
    localStorage.setItem(B_KEY, encryptData(JSON.stringify(branch)));
  }, [availableUserBranches]);

  const switchBranch = (branch) => {
    setActiveBranch(branch);
    localStorage.setItem(B_KEY, encryptData(JSON.stringify(branch)));
    setShowAnimation(true);
  };

  const value = useMemo(
    () => ({
      branches: availableUserBranches ?? [],
      activeBranch,
      hasMultipleBranches: availableUserBranches?.length > 1,
      loadingUserBranches,
      isMultiBranchModule, //indicating selected module supports multi-branch
      switchBranch,
      showAnimation,
      setShowAnimation
    }),
    [
      availableUserBranches,
      loadingUserBranches,
      activeModule,
      activeBranch,
      showAnimation
    ]
  );

  return (
    <BranchContext.Provider value={value}>{children}</BranchContext.Provider>
  );
};

export const useBranchContext = () => useContext(BranchContext);

export default BranchProvider;

