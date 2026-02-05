import { useQuery } from '@tanstack/react-query';
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react';
import { useLocation } from 'react-router-dom';
import {
  getActiveBranch,
  getLocalActiveMenu,
  getLocalModuleId,
  getLocalSubmoduleId,
  setLocalActiveMenu,
  setLocalModuleId,
  setLocalSubmoduleId
} from '../utilities/localStorage';
import { useUserContext } from './UserProvider';

const MenuContext = createContext();

const MenuProvider = ({ children }) => {
  const branch = getActiveBranch();

  const [selectedModuleId, setSelectedModuleId] = useState(getLocalModuleId());
  const [selectedSubmoduleId, setSelectedSubmoduleId] = useState(
    getLocalSubmoduleId()
  );
  const [selectedRootMenuId, setSelectedRootMenuId] =
    useState(getLocalActiveMenu());

  const parsedModuleId = !isNaN(selectedModuleId)
    ? Number(selectedModuleId)
    : null;
  const parsedSubmoduleId = !isNaN(selectedSubmoduleId)
    ? Number(selectedSubmoduleId)
    : null;
  const parsedRootMenuId = !isNaN(selectedRootMenuId)
    ? Number(selectedRootMenuId)
    : null;

  const { pathname } = useLocation();
  const { getAuthorizedMenuByPath } = useUserContext();
  const authorizedMenu = getAuthorizedMenuByPath(pathname ?? '');

  const authorizedMenuModuleId = `${authorizedMenu?.moduleId ?? ''}`;
  const authorizedMenuSubmoduleId = `${authorizedMenu?.submoduleId ?? ''}`;
  const authorizedMenuParentId = `${authorizedMenu?.parentId ?? ''}`;

  useEffect(() => {
    setLocalModuleId(parsedModuleId);
  }, [parsedModuleId]);

  useEffect(() => {
    setLocalSubmoduleId(parsedSubmoduleId);
  }, [parsedSubmoduleId]);

  useEffect(() => {
    setLocalActiveMenu(parsedRootMenuId);
  }, [parsedRootMenuId]);

  // Get module data by user
  const { data: moduleResponse, isLoading: moduleLoading } = useQuery(
    ['/api/Module/DropdownForUserWiseModules'],
    {
      enabled: parseInt(branch?.branchId) > 0,
      cacheTime: 0,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      refetchOnMount: true
    }
  );

  const moduleData = moduleResponse?.data || [];

  useEffect(() => {
    if (moduleData.length) {
      const moduleForLookup = authorizedMenuModuleId || getLocalModuleId();
      const foundModule = moduleData.some(
        ({ id = '' }) => `${id}` === `${moduleForLookup}`
      );
      setSelectedModuleId(foundModule ? moduleForLookup : moduleData[0]?.id);
    }
  }, [authorizedMenuModuleId, moduleData]);

  // Get submodule data by module id
  const { data: submoduleResponse, isLoading: submoduleLoading } = useQuery(
    [`/api/Submodule/DropdownForSubmodulesByUserAndModuleId/${parsedModuleId}`],
    {
      enabled: Boolean(parsedModuleId) && parseInt(branch?.branchId) > 0,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false
    }
  );

  const submoduleData = submoduleResponse?.data || [];

  useEffect(() => {
    if (submoduleData.length) {
      const submoduleForLookup =
        authorizedMenuSubmoduleId || getLocalSubmoduleId();
      const foundSubmodule = submoduleData.some(
        ({ id = '' }) => `${id}` === `${submoduleForLookup}`
      );
      setSelectedSubmoduleId(
        foundSubmodule ? submoduleForLookup : submoduleData[0]?.id
      );
    }
  }, [submoduleData, authorizedMenuSubmoduleId]);

  // Get menu data by submodule id
  const { data: menuResponse } = useQuery(
    [`/api/Menu/GetUserWiseMenu?SubmoduleId=${parsedSubmoduleId}`],
    {
      enabled: Boolean(parsedSubmoduleId) && parseInt(branch?.branchId) > 0,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false
    }
  );

  const menuData = menuResponse?.data || [];

  useEffect(() => {
    if (menuData.length) {
      const menuForLookup = authorizedMenuParentId || getLocalActiveMenu();
      const foundMenu = menuData.some(
        ({ id = '' }) => `${id}` === `${menuForLookup}`
      );
      setSelectedRootMenuId(foundMenu ? menuForLookup : menuData[0]?.id);
    }
  }, [menuData, authorizedMenuParentId]);

  const menuContextValues = useMemo(
    () => ({
      moduleData,
      moduleLoading,
      submoduleData,
      submoduleLoading,
      menuData,
      selectedModuleId: parsedModuleId,
      selectedSubmoduleId: parsedSubmoduleId,
      selectedRootMenuId: parsedRootMenuId,
      setSelectedModuleId,
      setSelectedSubmoduleId,
      setSelectedRootMenuId
    }),
    [
      moduleData,
      moduleLoading,
      submoduleData,
      submoduleLoading,
      menuData,
      parsedModuleId,
      parsedSubmoduleId,
      parsedRootMenuId
    ]
  );

  return (
    <MenuContext.Provider value={menuContextValues}>
      {children}
    </MenuContext.Provider>
  );
};

export const useMenuContext = () => useContext(MenuContext);

export default MenuProvider;
