import React from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import OTADashboard from "./admin/Pages/Dashboard/OTADashboard";
import Login from "./admin/Pages/Auth/Login";
import GetStart from "./admin/Pages/Auth/GetStart";
import AuthOutlets from "./admin/Outlets/AuthOutlets";
import MainOutlets from "./admin/Outlets/MainOutlets";

const MainApp = () => {
  const router = createBrowserRouter([
    //auth
    {
      path: "",
      element: <AuthOutlets />,
      children: [
        {
          path: "login",
          element: <Login />,
        },
        {
          path: "get-start",
          element: <GetStart />,
        },
      ],
    },

    // main layout
    {
      path: "",
      element: <MainOutlets />,
      children: [
        {
          path: "dashboard",
          element: <OTADashboard />,
        },
      ],
    },
  ]);
  return (
    <div>
      <RouterProvider router={router} />
    </div>
  );
};

export default MainApp;
