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
  const [moduleId, setModuleId] = useState();
  const [serviceId, setServiceId] = useState();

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
        if (!moduleId && !!getLocalModuleId()) {
          setModuleId(getLocalModuleId());
        } else if (module?.data?.length) {
          handleModuleIdChange(module?.data[0]?.id);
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
        if (!serviceId && !!getLocalServiceId()) {
          setServiceId(getLocalServiceId());
        } else if (service?.data?.length) {
          handleServiceIdChange(service?.data[0]?.id);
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
