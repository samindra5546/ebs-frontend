import { useUserContext } from '../../context/UserProvider';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useMenuContext } from '../../context/MenuProvider';

// import useGET from '../hooks/use-get.hook';
// import { API } from '../api/endpoints';

import { decryptData, encryptData } from '../../utilities/encryptionUtils';
import { B_KEY, getActiveBranch } from '../../utilities/localStorage';

const availableMultiBranchModules = ['Accounting', 'Requisition'];
const BranchContext = createContext();

const BranchProvider = ({ children }) => {
  const { userData } = useUserContext();
  const branch = getActiveBranch();

  const { moduleData, selectedModuleId } = useMenuContext() ?? {};
  // const [activeBranch, setActiveBranch] = useState(null);
  const [showAnimation, setShowAnimation] = useState(false);

  const activeModule = moduleData?.filter(
    (mod) => mod?.id === selectedModuleId
  )[0]?.name;

  const normalize = (str = '') => str.toLowerCase().trim();

  const isMultiBranchModule = availableMultiBranchModules.some((module) =>
    normalize(activeModule).includes(normalize(module))
  );

  // const {
  //   data: { data: availableUserBranches = [] } = {},
  //   loading: loadingUserBranches
  // } = useGET(`${API.BRANCH_BY_USER_ID}?userId=${userData?.id}`);

  // const getInitialBranch = (branches) => {
  //   const stored = decryptData(localStorage.getItem(B_KEY));
  //   if (stored && branches.some((b) => b.branchId === stored.branchId)) {
  //     return stored;
  //   }
  //   return branches.find((b) => b.isDefault) || branches[0] || null;
  // };

  // useEffect(() => {
  //   if (!availableUserBranches?.length) return;
  //   const branch = getInitialBranch(availableUserBranches);
  //   setActiveBranch(branch);
  //   localStorage.setItem(B_KEY, encryptData(JSON.stringify(branch)));
  // }, [availableUserBranches]);

  const switchBranch = (branch) => {
    // setActiveBranch(branch);
    localStorage.setItem(B_KEY, encryptData(JSON.stringify(branch)));
    setShowAnimation(true);
  };

  const value = useMemo(
    () => ({
      branches: userData?.userBranches ?? [],
      activeBranch: branch,
      hasMultipleBranches: userData?.userBranches?.length > 1,
      // loadingUserBranches: false,
      isMultiBranchModule, //indicating selected module supports multi-branch
      switchBranch,
      showAnimation,
      setShowAnimation
    }),
    [
      userData?.userBranches,
      // loadingUserBranches,
      activeModule,
      // activeBranch,
      showAnimation
    ]
  );

  return (
    <BranchContext.Provider value={value}>{children}</BranchContext.Provider>
  );
};

export const useBranchContext = () => useContext(BranchContext);

export default BranchProvider;

