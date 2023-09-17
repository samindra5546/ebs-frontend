import { lazy } from "@loadable/component";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import "./scss/main.scss";

//outlets
import AppOutlet from "./outlets/AppOutlet";
import AuthorizedOutlet from "./outlets/AuthorizedOutlet";
import FlightAdminOutlet from "./outlets/FlightAdminOutlet";
import RequiredPassOutlet from "./outlets/RequiredPassOutlet";
import UnauthorizedOutlet from "./outlets/UnauthorizedOutlet";

// project routes
import FlightRoutes from "./flight/FlightRoutes";

//#region Lazy imports
const ChangeDefaultPassword = lazy(() =>
  import("./flight/pages/Auth/ChangeDefaultPassword"),
);

// auth
const Login = lazy(() => import("./flight/pages/Auth/Login"));

//not found page
const Error404 = lazy(() => import("./flight/pages/Error/Error404"));
const ErrorComponent = lazy(() =>
  import("./flight/pages/Error/ErrorComponent"),
);

// dashboard
const HomePage = lazy(() => import("./flight/pages/Home/HomePage"));
//#endregion

const MainApp = () => {
  const router = createBrowserRouter([
    {
      path: "/",
      element: <AppOutlet />,
      children: [
        //auth
        {
          path: "login",
          element: <UnauthorizedOutlet />,
          children: [
            {
              path: "",
              element: <Login />,
            },
          ],
        },

        //change default password
        {
          path: "change-default-password",
          element: <RequiredPassOutlet />,
          children: [
            //change default password
            {
              path: "",
              element: <ChangeDefaultPassword />,
            },
          ],
        },

        // main layout
        {
          path: "",
          element: <AuthorizedOutlet />,
          children: [
            {
              path: "",
              element: <HomePage />,
            },
            {
              path: "",
              element: <FlightAdminOutlet />,
              children: FlightRoutes,
            },
          ],
        },

        // not found page
        {
          path: "*",
          element: <Error404 />,
        },
      ],
      errorElement: <ErrorComponent />,
    },
  ]);

  return <RouterProvider router={router} />;
};

export default MainApp;
