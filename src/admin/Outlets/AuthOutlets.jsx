import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import useUser from "../../hooks/useUser";

const AuthOutlets = () => {
  const { user_data = {} } = useUser();
  return (
    <div>
      {!Boolean(user_data?.data?.userId) ? (
        <Outlet />
      ) : (
        <Navigate to={"/"} replace={true} />
      )}
    </div>
  );
};

export default AuthOutlets;
