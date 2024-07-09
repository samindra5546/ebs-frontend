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
  const [selectedModuleId, setSelectedModuleId] = useState(getLocalModuleId());
  const [selectedSubmoduleId, setSelectedSubmoduleId] = useState(
    getLocalSubmoduleId()
  );
  const [expandedRootMenuId, setExpandedRootMenuId] =
    useState(getLocalActiveMenu());

  const { getAuthorizedMenuByPath } = useUserContext();
  const { pathname } = useLocation();

  const authorizedMenu = getAuthorizedMenuByPath(pathname);
  const authorizedMenuModuleId = `${authorizedMenu?.moduleId ?? ''}`;
  const authorizedMenuSubmoduleId = `${authorizedMenu?.submoduleId ?? ''}`;
  const authorizedMenuParentId = `${authorizedMenu?.parentId ?? ''}`;

  useEffect(() => {
    setLocalModuleId(selectedModuleId);
  }, [selectedModuleId]);

  useEffect(() => {
    setLocalSubmoduleId(selectedSubmoduleId);
  }, [selectedSubmoduleId]);

  useEffect(() => {
    setLocalActiveMenu(expandedRootMenuId);
  }, [expandedRootMenuId]);

  // Get module data by user
  const { data: moduleResponse } = useQuery(
    ['/api/Module/DropdownForUserWiseModules'],
    {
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
  const { data: submoduleResponse } = useQuery(
    [
      `/api/Submodule/DropdownForSubmodulesByUserAndModuleId/${selectedModuleId}`
    ],
    {
      enabled: Boolean(selectedModuleId),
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
    [
      `/api/Menu/GetUserWiseMenu?SubmoduleId=${selectedSubmoduleId}`,
      selectedSubmoduleId
    ],
    {
      enabled: Boolean(selectedSubmoduleId),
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
      setExpandedRootMenuId(foundMenu ? menuForLookup : menuData[0]?.id);
    }
  }, [menuData, authorizedMenuParentId]);

  const menuContextValues = useMemo(
    () => ({
      moduleData,
      submoduleData,
      menuData,
      selectedModuleId,
      selectedSubmoduleId,
      expandedRootMenuId,
      setSelectedModuleId,
      setSelectedSubmoduleId,
      setExpandedRootMenuId
    }),
    [
      moduleData,
      submoduleData,
      menuData,
      selectedModuleId,
      selectedSubmoduleId,
      expandedRootMenuId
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
