import "./scss/main.scss";

import loadable from "@loadable/component";
import React from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import AppOutlets from "./admin/Outlets/AppOutlets";

const Coupon = loadable(() => import("./admin/Components/Coupon/Coupon"));
const CurrencyConversion = loadable(() =>
  import("./admin/Components/Currency Conversion/CurrencyConversion")
);
const DefaultMarkup = loadable(() =>
  import("./admin/Components/Markup/Default Markup/DefaultMarkup")
);
const PaymentMethod = loadable(() =>
  import("./admin/Components/Payment/PaymentMethod/PaymentMethod")
);
const PaymentMethodType = loadable(() =>
  import("./admin/Components/Payment/PaymentMethodType/PaymentMethodType")
);
const TopAirlines = loadable(() =>
  import("./admin/Components/PromotionalActivities/TopAirlines/TopAirlines")
);
const RoleWiseMenu = loadable(() =>
  import("./admin/Components/Security/RoleWiseMenu/RoleWiseMenu")
);
const Supplier = loadable(() =>
  import("./admin/Components/Suppliers/Supplier/Supplier")
);
const SupplierCommission = loadable(() =>
  import("./admin/Components/Suppliers/SupplierCommission/SupplierCommission")
);

//outlets
const AuthOutlets = loadable(() => import("./admin/Outlets/AuthOutlets"));
const MainOutlets = loadable(() => import("./admin/Outlets/MainOutlets"));
// const PrivateOutlets = loadable(() => import("./admin/Outlets/AppOutlets"));

// auth
const Login = loadable(() => import("./admin/Pages/Auth/Login"));

//not found page
const Error404 = loadable(() => import("./admin/Pages/Error/Error404"));

//initialize page
// const GetStart = loadable(() => import("./admin/Pages/Auth/GetStart"));

// dashboard
const OTADashboard = loadable(() =>
  import("./admin/Pages/Dashboard/OTADashboard")
);

// general module
const Airlines = loadable(() =>
  import("./admin/Components/General/Airlines/Airlines")
);

// Promotional Activities module
const Campaign = loadable(() =>
  import("./admin/Components/PromotionalActivities/Campaign/Campaign")
);

// security module
const Roles = loadable(() => import("./admin/Components/Security/Roles"));
const Users = loadable(() => import("./admin/Components/Security/Users/Users"));
const Modules = loadable(() => import("./admin/Components/Security/Modules"));
const Services = loadable(() => import("./admin/Components/Security/Services"));

// configuration module
const Organization = loadable(() =>
  import("./admin/Components/Configuration/Organization/Organization")
);
const Company = loadable(() =>
  import("./admin/Components/Configuration/Company/Company")
);
const Branch = loadable(() =>
  import("./admin/Components/Configuration/Branch/Branch")
);
const Currency = loadable(() =>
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
          path: "login",
          element: <AuthOutlets />,
          children: [
            {
              path: "",
              element: <Login />,
            },
          ],
        },

        // main layout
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
      errorElement: <Error404 />,
    },
  ]);

  return <RouterProvider router={router} />;
};

export default MainApp;
