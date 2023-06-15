import "./scss/main.scss";

import React, { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
// import useUser from "./hooks/useUser";
// import ProgressLine from "./admin/Components/SharedLayouts/ProgressLine";
import Coupon from "./admin/Components/Coupon/Coupon";
import CurrencyConversion from "./admin/Components/Currency Conversion/CurrencyConversion";
import DefaultMarkup from "./admin/Components/Markup/Default Markup/DefaultMarkup";
import PaymentMethod from "./admin/Components/Payment/PaymentMethod/PaymentMethod";
import PaymentMethodType from "./admin/Components/Payment/PaymentMethodType/PaymentMethodType";
import TopAirlines from "./admin/Components/PromotionalActivities/TopAirlines/TopAirlines";
import RoleWiseMenu from "./admin/Components/Security/RoleWiseMenu/RoleWiseMenu";
import CustomLoading from "./admin/Components/SharedLayouts/CustomLoading";
import Supplier from "./admin/Components/Suppliers/Supplier/Supplier";
import SupplierCommission from "./admin/Components/Suppliers/SupplierCommission/SupplierCommission";

//outlets
const AuthOutlets = lazy(() => import("./admin/Outlets/AuthOutlets"));
const MainOutlets = lazy(() => import("./admin/Outlets/MainOutlets"));
const AppOutlets = lazy(() => import("./admin/Outlets/AppOutlets"));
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

// general module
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

const SupplierType = lazy(() =>
  import("./admin/Components/Configuration/SupplierType/SupplierTypes")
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
                  path: "supplierType",
                  element: <SupplierType />,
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

  return (
    <>
      <Suspense fallback={<CustomLoading />}>
        <RouterProvider router={router} />
      </Suspense>
    </>
  );
};

export default MainApp;
