import React from "react";
import useUser from "../../hooks/useUser";
import { Navigate, Outlet } from "react-router-dom";

const PrivateOutlets = () => {
  const { user_data = {} } = useUser();
  return (
    <div>
      {Boolean(user_data?.data?.userId) ? (
        <Outlet />
      ) : (
        <Navigate to={"/auth/login"} replace={true} />
      )}
    </div>
  );
};

export default PrivateOutlets;
