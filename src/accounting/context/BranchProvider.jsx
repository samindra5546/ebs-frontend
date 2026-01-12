import { useUserContext } from '../../context/UserProvider';
import { createContext, useContext, useMemo } from 'react';
import { useMenuContext } from '../../context/MenuProvider';
import useGET from '../hooks/use-get.hook';

const availableMultiBranchModules = ['Accounting', 'Requisition'];
const BranchContext = createContext();

const BranchProvider = ({ children }) => {
  const { userData } = useUserContext();
  const { moduleData, selectedModuleId } = useMenuContext() ?? {};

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
  } = useGET(`/api/UserBranch/DropdownForUserBranch?userId=${userData?.id}`);

  const value = useMemo(
    () => ({
      branches: availableUserBranches ?? [],
      defaultBranch: availableUserBranches?.filter(
        (branch) => !!branch?.isDefault
      )[0],
      hasMultipleBranches: (availableUserBranches?.length ?? 0) > 1,
      loadingUserBranches,
      isMultiBranchModule
    }),
    [availableUserBranches, loadingUserBranches, activeModule]
  );

  return (
    <BranchContext.Provider value={value}>{children}</BranchContext.Provider>
  );
};

export const useBranchContext = () => useContext(BranchContext);

export default BranchProvider;

