import React from "react";
import { useUserContext } from "../../context/UserProvider";
import { Navigate, Outlet } from "react-router-dom";

const RequiredPassOutlets = () => {
  const { userFound, isPasswordUpdatedByUser } = useUserContext();

  if (!userFound) {
    return <Navigate to={"/login"} replace={true} />;
  }

  if (userFound && isPasswordUpdatedByUser) {
    return <Navigate to={"/"} replace={true} />;
  }

  return <Outlet />;
};

export default RequiredPassOutlets;
