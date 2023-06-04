import React, { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import useUser from "./hooks/useUser";
import ProgressLine from "./admin/Components/SharedLayouts/ProgressLine";
import Modules from "./admin/Components/Security/Modules";
import Services from "./admin/Components/Security/Services";
import Users from "./admin/Components/Security/Users/Users";
import Organization from "./admin/Components/Configuration/Organization/Organization";
import Company from "./admin/Components/Configuration/Company/Company";
import Branch from "./admin/Components/Configuration/Branch/Branch";
// import Login from "./admin/Pages/Auth/Login";
// import GetStart from "./admin/Pages/Auth/GetStart";
// import AuthOutlets from "./admin/Outlets/AuthOutlets";
// import MainOutlets from "./admin/Outlets/MainOutlets";
// import AppOutlets from "./admin/Outlets/AppOutlets";
// import PrivateOutlets from "./admin/Outlets/PrivateOutlets";
// import Error404 from "./admin/Pages/Error/Error404";
// import Roles from "./admin/Components/Security/Roles";
const OTADashboard = lazy(() => import("./admin/Pages/Dashboard/OTADashboard"));
const Login = lazy(() => import("./admin/Pages/Auth/Login"));
const GetStart = lazy(() => import("./admin/Pages/Auth/GetStart"));
const AuthOutlets = lazy(() => import("./admin/Outlets/AuthOutlets"));
const MainOutlets = lazy(() => import("./admin/Outlets/MainOutlets"));
const AppOutlets = lazy(() => import("./admin/Outlets/AppOutlets"));
const PrivateOutlets = lazy(() => import("./admin/Outlets/AppOutlets"));
const Error404 = lazy(() => import("./admin/Pages/Error/Error404"));
const Roles = lazy(() => import("./admin/Components/Security/Roles"));

const MainApp = () => {
  const { user_loading } = useUser();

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
                {
                  path: "module",
                  element: <Modules />,
                },
                {
                  path: "service",
                  element: <Services />,
                },
                {
                  path: "users",
                  element: <Users />,
                },
                {
                  path: "organization",
                  element: <Organization />,
                },
                {
                  path: "company",
                  element: <Company />,
                },
                {
                  path: "branch",
                  element: <Branch />,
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
      <Suspense fallback={<ProgressLine loading={user_loading} />}>
        <RouterProvider router={router} />
      </Suspense>
      <ProgressLine loading={user_loading} />
    </>
  );
};

export default MainApp;
