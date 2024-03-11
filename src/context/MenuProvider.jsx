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

  useEffect(() => {
    if (authorizedMenuModuleId && authorizedMenuModuleId !== selectedModuleId) {
      setSelectedModuleId(authorizedMenuModuleId);
    }
  }, [authorizedMenuModuleId]);

  // get module data by user
  const { data: { data: moduleData = [] } = {} } = useQuery(
    [`/api/Module/DropdownForUserWiseModules`],
    {
      cacheTime: 0,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      onSuccess: (module) => {
        const localModuleId = getLocalModuleId();
        setSelectedModuleId(
          !selectedModuleId && localModuleId ? localModuleId : module.data[0].id
        );
      },
      refetchOnMount: true
    }
  );

  // get submodule data by module id
  const { data: { data: submoduleData = [] } = {} } = useQuery(
    [
      `/api/Submodule/DropdownForSubmodulesByUserAndModuleId/${selectedModuleId}`
    ],
    {
      enabled: Boolean(selectedModuleId),
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      onSuccess: (service) => {
        if (service?.data?.length) {
          const localSubmoduleId = getLocalSubmoduleId();
          const foundService = service.data.find(
            ({ id = '' }) => `${id}` === authorizedMenuSubmoduleId
          );
          setSelectedSubmoduleId(
            foundService
              ? authorizedMenuSubmoduleId
              : !selectedSubmoduleId && localSubmoduleId
                ? localSubmoduleId
                : service.data[0].id
          );
        }
      }
    }
  );

  const { data: { data: menuData = [] } = {} } = useQuery(
    [
      `/api/Menu/GetUserWiseMenu?SubmoduleId=${selectedSubmoduleId}`,
      selectedSubmoduleId
    ],
    {
      enabled: Boolean(selectedSubmoduleId),
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      onSuccess: (menuData) => {
        if (menuData?.data?.length) {
          const localActiveMenu = getLocalActiveMenu();
          const foundMenu = menuData.data.some(
            ({ id = '' }) => `${id}` === authorizedMenuParentId
          );
          setExpandedRootMenuId(
            foundMenu
              ? authorizedMenuParentId
              : !expandedRootMenuId && localActiveMenu
                ? localActiveMenu
                : menuData.data[0].id
          );
        }
      }
    }
  );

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
