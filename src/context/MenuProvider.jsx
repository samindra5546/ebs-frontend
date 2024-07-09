import { useQuery } from '@tanstack/react-query';
import React, { createContext, useContext, useEffect, useState } from 'react';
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
  const [selectedModuleId, setSelectedModuleId] = useState();
  const [selectedSubmoduleId, setSelectedSubmoduleId] = useState();
  const [expandedRootMenuId, setExpandedRootMenuId] = useState();

  const { getAuthorizedMenuByPath } = useUserContext();
  const { pathname } = useLocation();

  const authorizedMenu = getAuthorizedMenuByPath(pathname);
  const authorizedMenuModuleId = `${authorizedMenu?.moduleId ?? ''}`;
  const authorizedMenuSubmoduleId = `${authorizedMenu?.submoduleId ?? ''}`;
  const authorizedMenuParentId = `${authorizedMenu?.parentId ?? ''}`;

  useEffect(() => {
    const localModuleId = getLocalModuleId();
    if (localModuleId?.toString() !== selectedModuleId?.toString()) {
      setLocalModuleId(selectedModuleId);
    }
  }, [selectedModuleId]);

  useEffect(() => {
    const localSubmoduleId = getLocalSubmoduleId();
    if (localSubmoduleId?.toString() !== selectedSubmoduleId?.toString()) {
      setLocalSubmoduleId(selectedSubmoduleId);
    }
  }, [selectedSubmoduleId]);

  useEffect(() => {
    const localActiveMenu = getLocalActiveMenu();
    if (localActiveMenu?.toString() !== expandedRootMenuId?.toString()) {
      setLocalActiveMenu(expandedRootMenuId);
    }
  }, [expandedRootMenuId]);

  // get module data by user
  const { data: { data: moduleData = [] } = {} } = useQuery(
    [`/api/Module/DropdownForUserWiseModules`],
    {
      cacheTime: 0,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      refetchOnMount: true
    }
  );

  useEffect(() => {
    if (moduleData?.length) {
      const localModuleId = getLocalModuleId();
      const moduleForLookup = authorizedMenuModuleId || localModuleId;
      const foundModule = moduleData.some(
        ({ id = '' }) => `${id}` === `${moduleForLookup}`
      );

      if (foundModule) {
        setSelectedModuleId(moduleForLookup);
      } else {
        setSelectedModuleId(moduleData[0]?.id);
      }
    }
  }, [authorizedMenuModuleId, moduleData]);

  // get submodule data by module id
  const { data: { data: submoduleData = [] } = {} } = useQuery(
    [
      `/api/Submodule/DropdownForSubmodulesByUserAndModuleId/${selectedModuleId}`
    ],
    {
      enabled: Boolean(selectedModuleId),
      refetchOnWindowFocus: false,
      refetchOnReconnect: false
    }
  );

  useEffect(() => {
    if (submoduleData?.length) {
      const localSubmoduleId = getLocalSubmoduleId();
      const submoduleForLookup = authorizedMenuSubmoduleId || localSubmoduleId;
      const foundSubmodule = submoduleData.some(
        ({ id = '' }) => `${id}` === `${submoduleForLookup}`
      );

      if (foundSubmodule) {
        setSelectedSubmoduleId(submoduleForLookup);
      } else {
        setSelectedSubmoduleId(submoduleData[0].id);
      }
    }
  }, [submoduleData, authorizedMenuSubmoduleId]);

  const { data: { data: menuData = [] } = {} } = useQuery(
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

  useEffect(() => {
    if (menuData?.length) {
      const localActiveMenu = getLocalActiveMenu();
      const menuForLookup = authorizedMenuParentId || localActiveMenu;
      const foundMenu = menuData.some(
        ({ id = '' }) => `${id}` === `${menuForLookup}`
      );

      if (foundMenu) {
        setExpandedRootMenuId(menuForLookup);
      } else {
        setExpandedRootMenuId(menuData[0].id);
      }
    }
  }, [menuData, authorizedMenuParentId]);

  const menuContextValues = {
    // states
    moduleData,
    submoduleData,
    menuData,
    selectedModuleId,
    selectedSubmoduleId,
    expandedRootMenuId,

    // methods
    setSelectedModuleId,
    setSelectedSubmoduleId,
    setExpandedRootMenuId
  };

  return (
    <MenuContext.Provider value={menuContextValues}>
      {children}
    </MenuContext.Provider>
  );
};

export const useMenuContext = () => useContext(MenuContext);

export default MenuProvider;
