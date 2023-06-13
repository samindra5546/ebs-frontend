import "./scss/main.scss";

import React, { lazy } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import AppOutlets from "./admin/Outlets/AppOutlets";

const Coupon = lazy(() => import("./admin/Components/Coupon/Coupon"));
const CurrencyConversion = lazy(() =>
  import("./admin/Components/Currency Conversion/CurrencyConversion")
);
const DefaultMarkup = lazy(() =>
  import("./admin/Components/Markup/Default Markup/DefaultMarkup")
);
const PaymentMethod = lazy(() =>
  import("./admin/Components/Payment/PaymentMethod/PaymentMethod")
);
const PaymentMethodType = lazy(() =>
  import("./admin/Components/Payment/PaymentMethodType/PaymentMethodType")
);
const TopAirlines = lazy(() =>
  import("./admin/Components/PromotionalActivities/TopAirlines/TopAirlines")
);
const RoleWiseMenu = lazy(() =>
  import("./admin/Components/Security/RoleWiseMenu/RoleWiseMenu")
);
const Supplier = lazy(() =>
  import("./admin/Components/Suppliers/Supplier/Supplier")
);
const SupplierCommission = lazy(() =>
  import("./admin/Components/Suppliers/SupplierCommission/SupplierCommission")
);

//outlets
const AuthOutlets = lazy(() => import("./admin/Outlets/AuthOutlets"));
const MainOutlets = lazy(() => import("./admin/Outlets/MainOutlets"));
const PrivateOutlets = lazy(() => import("./admin/Outlets/AppOutlets"));

// auth
const Login = lazy(() => import("./admin/Pages/Auth/Login"));

//not found page
const Error404 = lazy(() => import("./admin/Pages/Error/Error404"));

//initialize page
// const GetStart = lazy(() => import("./admin/Pages/Auth/GetStart"));

// dashboard
const OTADashboard = lazy(() => import("./admin/Pages/Dashboard/OTADashboard"));

// general module
const Airlines = lazy(() =>
  import("./admin/Components/General/Airlines/Airlines")
);

// Promotional Activities module
const Campaign = lazy(() =>
  import("./admin/Components/PromotionalActivities/Campaign/Campaign")
);

// security module
const Roles = lazy(() => import("./admin/Components/Security/Roles"));
const Users = lazy(() => import("./admin/Components/Security/Users/Users"));
const Modules = lazy(() => import("./admin/Components/Security/Modules"));
const Services = lazy(() => import("./admin/Components/Security/Services"));

// configuration module
const Organization = lazy(() =>
  import("./admin/Components/Configuration/Organization/Organization")
);
const Company = lazy(() =>
  import("./admin/Components/Configuration/Company/Company")
);
const Branch = lazy(() =>
  import("./admin/Components/Configuration/Branch/Branch")
);
const Currency = lazy(() =>
  import("./admin/Components/Configuration/Currency/Currency")
);

const MainApp = () => {
  // const { user_loading } = useUser();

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
            // {
            //   path: "",
            //   element: <GetStart />,
            // },
            {
              path: "",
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
                  path: "role-wise-menu",
                  element: <RoleWiseMenu />,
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
                {
                  path: "airlines",
                  element: <Airlines />,
                },
                {
                  path: "supplier",
                  element: <Supplier />,
                },
                {
                  path: "supplier-commission",
                  element: <SupplierCommission />,
                },
                {
                  path: "default-markup",
                  element: <DefaultMarkup />,
                },
                {
                  path: "payment-method",
                  element: <PaymentMethod />,
                },
                {
                  path: "payment-method-type",
                  element: <PaymentMethodType />,
                },
                {
                  path: "campaign",
                  element: <Campaign />,
                },
                {
                  path: "coupon",
                  element: <Coupon />,
                },
                {
                  path: "top-airlines",
                  element: <TopAirlines />,
                },
                {
                  path: "currency",
                  element: <Currency />,
                },
                {
                  path: "currency-conversion",
                  element: <CurrencyConversion />,
                },
              ],
            },
          ],
        },
      ],
      errorElement: <Error404 />,
    },
  ]);

  return <RouterProvider router={router} />;
};

export default MainApp;
