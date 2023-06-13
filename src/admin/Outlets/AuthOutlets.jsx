import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useUserContext } from "../../context/UserProvider";

const AuthOutlets = () => {
  const { userFound } = useUserContext();

  return (
    <div>{!userFound ? <Outlet /> : <Navigate to={"/"} replace={true} />}</div>
  );
};

export default AuthOutlets;
