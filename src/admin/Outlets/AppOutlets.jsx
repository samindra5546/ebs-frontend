import React from "react";
import useUser from "../../hooks/useUser";
import { Outlet } from "react-router-dom";
import { HashLoader } from "react-spinners";
import CustomLoading from "../Components/SharedLayouts/CustomLoading";

const AppOutlets = () => {
  const { user_loading } = useUser();
  return (
    <div>
      {Boolean(user_loading) ? CustomLoading(user_loading) : <Outlet />}
    </div>
  );
};

export default AppOutlets;
