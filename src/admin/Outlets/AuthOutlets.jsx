import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useUserContext } from "../../context/UserProvider";

const AuthOutlets = () => {
  const { userFound } = useUserContext();

  if (userFound) {
    return <Navigate to={"/"} replace={true} />;
  }

  return <Outlet />;
};

export default AuthOutlets;
