import { useQuery } from "@tanstack/react-query";
import React, { createContext, useContext, useState } from "react";
import {
  getLocalModuleId,
  getLocalServiceId,
  setLocalModuleId,
  setLocalServiceId,
} from "../admin/helper/localStorage";

const MenuContext = createContext();

const MenuProvider = ({ children }) => {
  const [moduleId, setModuleId] = useState(getLocalModuleId());
  const [serviceId, setServiceId] = useState(getLocalServiceId());

  const handleModuleIdChange = (id) => {
    setModuleId(id);
    setLocalModuleId(id);
  };

  const handleServiceIdChange = (id) => {
    setServiceId(id);
    setLocalServiceId(id);
  };

  // get module data by user
  const { data: { data: moduleData = [] } = {} } = useQuery(
    [`/api/Module/GetUserWiseModule`],
    {
      cacheTime: 0,
      onSuccess: (module) => {
        if (!moduleId && module?.data?.length) {
          setModuleId(module?.data[0]?.id);
        }
      },
    }
  );

  // get services data by module id
  const { data: { data: servicesData = [] } = {} } = useQuery(
    [`/api/Service/GetUserWiseServiceByModuleId?moduleId=${moduleId}`],
    {
      enabled: Boolean(moduleId),
      onSuccess: (service) => {
        if (!serviceId && service?.data?.length) {
          setServiceId(service?.data[0]?.id);
        }
      },
    }
  );

  const { data: { data: menuData = [] } = {} } = useQuery(
    [`/api/Menu/GetUserWiseMenu?serviceId=${serviceId}`],
    {
      enabled: Boolean(serviceId),
    }
  );

  const menuContextValues = {
    // states
    moduleId,
    serviceId,
    moduleData,
    servicesData,
    menuData,

    // methods
    handleModuleIdChange,
    handleServiceIdChange,
  };

  return (
    <MenuContext.Provider value={menuContextValues}>
      {children}
    </MenuContext.Provider>
  );
};

export const useMenuContext = () => useContext(MenuContext);

export default MenuProvider;
