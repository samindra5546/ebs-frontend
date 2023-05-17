import React from "react";
import { Outlet } from "react-router-dom";

const AuthOutlets = () => {
  return (
    <div>
      <Outlet />
    </div>
  );
};

export default AuthOutlets;
