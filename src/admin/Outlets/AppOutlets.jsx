import React from "react";
import useUser from "../../hooks/useUser";
import { Outlet } from "react-router-dom";
import { HashLoader } from "react-spinners";

const AppOutlets = () => {
  const { user_loading } = useUser();
  return (
    <div>
      {Boolean(user_loading) ? (
        <div className="container-fluid vh-100 d-flex justify-content-center align-items-center ">
          <HashLoader color="#36d7b7" size={40} />
        </div>
      ) : (
        <Outlet />
      )}
    </div>
  );
};

export default AppOutlets;
