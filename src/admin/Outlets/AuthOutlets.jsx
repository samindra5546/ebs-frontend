import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useUserContext } from "../../context/UserProvider";

const AuthOutlets = () => {
  const { userFound, passwordChangeRequired } = useUserContext();
  if (passwordChangeRequired) {
    return <Navigate to={"/login/change-default-password"} replace={true} />;
  }

  if (userFound) {
    return <Navigate to={"/"} replace={true} />;
  }

  return <Outlet />;
};

export default AuthOutlets;
