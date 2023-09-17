import React, { Suspense, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import CustomLoading from "../admin/Components/SharedLayouts/CustomLoading";
import { useUserContext } from "../context/UserProvider";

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

  return (
    <Suspense fallback={<CustomLoading />}>
      {userLoading ? <CustomLoading /> : <Outlet />}
    </Suspense>
  );
};

export default AppOutlets;
