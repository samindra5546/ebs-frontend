import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useUserContext } from "../context/UserProvider";

const UnauthorizedOutlet = () => {
  const { userFound, isPasswordUpdatedByUser } = useUserContext();

  // if (userFound && !isPasswordUpdatedByUser) {
  //   return <Navigate to={"/change-default-password"} replace={true} />;
  // }
  
  //below code will be deleted start
  if (userFound) {
    return <Navigate to={"/"} replace={true} />;
  }
  //below code will be deleted end

  if (userFound && isPasswordUpdatedByUser) {
    return <Navigate to={"/"} replace={true} />;
  }

  return <Outlet />;
};

export default UnauthorizedOutlet;
