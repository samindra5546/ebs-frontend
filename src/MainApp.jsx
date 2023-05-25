import React from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import OTADashboard from "./admin/Pages/Dashboard/OTADashboard";
import Login from "./admin/Pages/Auth/Login";
import GetStart from "./admin/Pages/Auth/GetStart";
import AuthOutlets from "./admin/Outlets/AuthOutlets";
import MainOutlets from "./admin/Outlets/MainOutlets";
import useUser from "./hooks/useUser";
import { HashLoader } from "react-spinners";
import AppOutlets from "./admin/Outlets/AppOutlets";
import PrivateOutlets from "./admin/Outlets/PrivateOutlets";
import Error404 from "./admin/Pages/Error/Error404";
import Roles from "./admin/Components/Security/Roles";

const MainApp = () => {
  const { user_data, user_error, user_loading } = useUser();

  const router = createBrowserRouter([
    {
      path: "/",
      element: <AppOutlets />,
      children: [
        //auth
        {
          path: "auth",
          element: <AuthOutlets />,
          children: [
            {
              path: "login",
              element: <Login />,
            },
          ],
        },

        // main layout
        {
          path: "",
          element: <PrivateOutlets />,
          children: [
            {
              path: "",
              element: <GetStart />,
            },
            {
              path: "dashboard",
              element: <MainOutlets />,
              children: [
                {
                  path: "",
                  element: <OTADashboard />,
                },
                {
                  path: "roles",
                  element: <Roles />,
                },
              ],
            },
          ],
        },
      ],
      errorElement: <Error404 />,
    },
  ]);
  return (
    <>
      {user_loading ? (
        <HashLoader color="#36d7b7" size={40} />
      ) : (
        <RouterProvider router={router} />
      )}
    </>
  );
};

export default MainApp;
