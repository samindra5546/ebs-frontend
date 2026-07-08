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

  const parsedModuleId = selectedModuleId;
  const parsedSubmoduleId = selectedSubmoduleId;
  const parsedRootMenuId = selectedRootMenuId;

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
      enabled: !!branch?.branchId,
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
      enabled: !!parsedModuleId,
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
  const { data: menuResponse, isLoading: menuLoading } = useQuery(
    [`/api/Menu/GetUserWiseMenu?SubmoduleId=${parsedSubmoduleId}`],
    {
      enabled: !!parsedSubmoduleId && !!branch?.branchId,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false
    }
  );

  const menuData = menuResponse?.data || [];

  useEffect(() => {
    if (!menuData.length) return;

    // At the dashboard root, always leave nothing selected — regardless of
    // any previously stored/authorized menu — so the static Dashboard entry
    // reads as the active one instead of restoring or force-highlighting a
    // dynamic menu item.
    if (pathname === '/') {
      setSelectedRootMenuId('');
      return;
    }

    const menuForLookup = authorizedMenuParentId || getLocalActiveMenu();
    const foundMenu = menuData.some(
      ({ id = '' }) => `${id}` === `${menuForLookup}`
    );
    setSelectedRootMenuId(foundMenu ? menuForLookup : menuData[0]?.id);
  }, [menuData, authorizedMenuParentId, pathname]);

  const menuContextValues = useMemo(
    () => ({
      moduleData,
      moduleLoading,
      submoduleData,
      submoduleLoading,
      menuData,
      menuLoading,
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
      menuLoading,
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
