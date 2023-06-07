import { useQuery } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { useContext } from "react";
import { createContext } from "react";
import { useNavigate } from "react-router-dom";

const MenuContext = createContext();

const MenuProvider = ({ children }) => {
  const [moduleId, setModuleId] = useState("");
  const [serviceId, setServiceId] = useState("");

  const navigate = useNavigate();

  // get module data by user
  const { data: { data: moduleData = [] } = {} } = useQuery(
    [`/api/Module/GetUserWiseModule`],
    {
      cacheTime: 0,
      onSuccess: (module) => {
        if (module?.data?.length) {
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
        if (service?.data?.length) {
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

  useEffect(() => {
    navigate("/");
  }, [serviceId, moduleId]);

  const menuContextValues = {
    // states
    moduleId,
    serviceId,
    moduleData,
    servicesData,
    menuData,

    // methods
    setModuleId,
    setServiceId,
  };

  return (
    <MenuContext.Provider value={menuContextValues}>
      {children}
    </MenuContext.Provider>
  );
};

export const useMenuContext = () => useContext(MenuContext);

export default MenuProvider;
