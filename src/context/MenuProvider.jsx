import { useQuery } from '@tanstack/react-query';
import React, { createContext, useContext, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  getLocalActiveMenu,
  getLocalModuleId,
  getLocalServiceId,
  setLocalActiveMenu,
  setLocalActiveSubMenu,
  setLocalModuleId,
  setLocalServiceId
} from '../utilities/localStorage';
import { useUserContext } from './UserProvider';

const MenuContext = createContext();

const MenuProvider = ({ children }) => {
  const [moduleId, setModuleId] = useState();
  const [serviceId, setServiceId] = useState();
  const [activeMenu, setActiveMenu] = useState();
  const [activeSubmenu, setActiveSubmenu] = useState('');
  const { pathname } = useLocation();
  const { getAuthorizedMenuByPath } = useUserContext();

  const authorizedMenu = getAuthorizedMenuByPath(pathname);
  const authorizedMenuModuleId = `${authorizedMenu?.moduleId ?? ''}`;
  const authorizedMenuSubmoduleId = `${authorizedMenu?.submoduleId ?? ''}`;
  const authorizedMenuParentId = `${authorizedMenu?.parentId ?? ''}`;

  const handleModuleIdChange = (id) => {
    setModuleId(id);
    setLocalModuleId(id);
  };

  const handleServiceIdChange = (id) => {
    setServiceId(id);
    setLocalServiceId(id);
  };

  const handleActiveMenuChange = (status) => {
    setActiveMenu((activeMenu) => (activeMenu === status ? '' : status));
    setLocalActiveMenu(status);
  };

  const handleActiveSubmenuChange = (status) => {
    setActiveSubmenu((activeMenu) => (activeMenu === status ? '' : status));
    setLocalActiveSubMenu(status);
  };

  if (authorizedMenuModuleId && authorizedMenuModuleId !== moduleId) {
    handleModuleIdChange(authorizedMenuModuleId);
  }

  // get module data by user
  const { data: { data: moduleData = [] } = {} } = useQuery(
    [`/api/Module/DropdownForUserWiseModules`],
    {
      cacheTime: 0,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      onSuccess: (module) => {
        const localModuleId = getLocalModuleId();
        !moduleId && localModuleId
          ? setModuleId(localModuleId)
          : module?.data?.length && handleModuleIdChange(module.data[0].id);
      },
      refetchOnMount: true
    }
  );

  // get services data by module id
  const { data: { data: servicesData = [] } = {} } = useQuery(
    [`/api/Submodule/DropdownForSubmodulesByUserAndModuleId/${moduleId}`],
    {
      enabled: Boolean(moduleId),
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      onSuccess: (service) => {
        const localServiceId = getLocalServiceId();
        if (service?.data?.length) {
          const foundService = service.data.find(
            ({ id = '' }) => `${id}` === authorizedMenuSubmoduleId
          );
          foundService
            ? handleServiceIdChange(authorizedMenuSubmoduleId)
            : !serviceId && localServiceId
              ? setServiceId(localServiceId)
              : handleServiceIdChange(service.data[0].id);
        }
      }
    }
  );

  const { data: { data: menuData = [] } = {} } = useQuery(
    [`/api/Menu/GetUserWiseMenu?SubmoduleId=${serviceId}`],
    {
      enabled: Boolean(serviceId),
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      onSuccess: (menuData) => {
        const localActiveMenu = getLocalActiveMenu();
        if (menuData?.data?.length) {
          const foundMenu = menuData.data.some(
            ({ id = '' }) => `${id}` === authorizedMenuParentId
          );
          foundMenu
            ? handleActiveMenuChange(authorizedMenuParentId)
            : !activeMenu && localActiveMenu
              ? setActiveMenu(localActiveMenu)
              : handleActiveMenuChange(menuData.data[0].id);
        }
      }
    }
  );

  const menuContextValues = {
    // states
    moduleId,
    serviceId,
    moduleData,
    servicesData,
    menuData,
    activeMenu,
    activeSubmenu,

    // methods
    handleModuleIdChange,
    handleServiceIdChange,
    handleActiveMenuChange,
    handleActiveSubmenuChange
  };

  return (
    <MenuContext.Provider value={menuContextValues}>
      {children}
    </MenuContext.Provider>
  );
};

export const useMenuContext = () => useContext(MenuContext);

export default MenuProvider;
