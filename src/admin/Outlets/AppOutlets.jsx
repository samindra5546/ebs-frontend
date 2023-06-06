import React from "react";
import useUser from "../../hooks/useUser";
import { Outlet, useLocation } from "react-router-dom";
import { HashLoader } from "react-spinners";
import CustomLoading from "../Components/SharedLayouts/CustomLoading";
import { useEffect } from "react";

const AppOutlets = () => {
  const { user_loading } = useUser();

  // Scroll-to-top
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    });
  }, [pathname]);

  return (
    <div>
      {Boolean(user_loading) ? CustomLoading(user_loading) : <Outlet />}
    </div>
  );
};

export default AppOutlets;
