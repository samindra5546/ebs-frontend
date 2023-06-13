import React, { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useUserContext } from "../../context/UserProvider";
import CustomLoading from "../Components/SharedLayouts/CustomLoading";

const AppOutlets = () => {
  const { userLoading } = useUserContext();

  // Scroll-to-top
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    });
  }, [pathname]);

  return <div>{userLoading ? <CustomLoading /> : <Outlet />}</div>;
};

export default AppOutlets;
