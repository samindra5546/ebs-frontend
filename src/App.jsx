import { lazy } from "@loadable/component";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import "./scss/main.scss";

//outlets
import AppOutlet from "./outlets/AppOutlet";
import AuthorizedOutlet from "./outlets/AuthorizedOutlet";
import FlightAdminOutlet from "./outlets/FlightAdminOutlet";
import RequiredPassOutlet from "./outlets/RequiredPassOutlet";
import UnauthorizedOutlet from "./outlets/UnauthorizedOutlet";

//#region Lazy imports
// Page Components
const FailedAutoTickets = lazy(() =>
  import("./admin/Components/ActionCenter/FailedAutoTickets/FailedAutoTickets"),
);
const RefundRequests = lazy(() =>
  import("./admin/Components/ActionCenter/RefundRequests/RefundRequests"),
);
const ReissueRequests = lazy(() =>
  import("./admin/Components/ActionCenter/ReissueRequests/ReissueRequests"),
);
const AllTicketsTable = lazy(() =>
  import(
    "./admin/Components/BookingAndTicket/AllTickets/AllTickets/AllTicketsTable"
  ),
);
const InvoiceRegistry = lazy(() =>
  import(
    "./admin/Components/BookingAndTicket/AllTickets/AllTickets/InvoiceRegistry"
  ),
);
const SplitTicket = lazy(() =>
  import(
    "./admin/Components/BookingAndTicket/AllTickets/SplitTicket/SplitTicket"
  ),
);
const CancelledBookings = lazy(() =>
  import(
    "./admin/Components/BookingAndTicket/CancelledBookings/CancelledBookings"
  ),
);
const ChargeManagement = lazy(() =>
  import("./admin/Components/ChargeManagement/ChargeManagement"),
);
const EmailTemplate = lazy(() =>
  import("./admin/Components/Configuration/EmailTemplate/EmailTemplate"),
);
const SMSTemplate = lazy(() =>
  import("./admin/Components/Configuration/SMSTemplate/SMSTemplate"),
);
const EscalatedTickets = lazy(() =>
  import("./admin/Components/PotentialLeads/EscalatedTicket/EscalatedTickets"),
);
const FailedPayments = lazy(() =>
  import("./admin/Components/PotentialLeads/FailedPayments/FailedPayments"),
);
const ManuallyIssuedTickets = lazy(() =>
  import(
    "./admin/Components/PotentialLeads/ManuallyIssuedTicket/ManuallyIssuedTickets"
  ),
);
const DynamicSupplierCommision = lazy(() =>
  import(
    "./admin/Components/Suppliers/DynamicSupplierCommision/DynamicSupplierCommision"
  ),
);
const ChangeDefaultPassword = lazy(() =>
  import("./admin/Pages/Auth/ChangeDefaultPassword"),
);
const Overview = lazy(() => import("./admin/Pages/Overview/Overview"));
const FlownTicketPnr = lazy(() =>
  import("./admin/Pages/Reports/FlownTicketPnr"),
);
const RefundReport = lazy(() => import("./admin/Pages/Reports/RefundReport"));

const PendingManualRefund = lazy(() =>
  import(
    "./admin/Components/ActionCenter/PendingManualRefund/PendingManualRefund"
  ),
);
const ReissueReport = lazy(() => import("./admin/Pages/Reports/ReissueReport"));
const TicketModeration = lazy(() =>
  import("./admin/Components/ActionCenter/TicketModeration/TicketModeration"),
);
const PendingManualTicket = lazy(() =>
  import(
    "./admin/Components/ActionCenter/PendingManualTicket/PendingManualTicket"
  ),
);
const RefundReportCustomer = lazy(() =>
  import("./admin/Pages/Reports/RefundReportCustomer"),
);
const PurchaseReport = lazy(() =>
  import("./admin/Pages/Reports/PurchaseReport"),
);
const BookingRatioReport = lazy(() =>
  import("./admin/Pages/Reports/BookingRatioReport"),
);
const SupplierWiseReport = lazy(() =>
  import("./admin/Pages/Reports/SupplierWiseReport"),
);
const SalesFlight = lazy(() => import("./admin/Pages/Reports/SalesFlight"));
const VoidTickets = lazy(() =>
  import("./admin/Components/BookingAndTicket/VoidTickets/VoidTickets"),
);
const RefundedTickets = lazy(() =>
  import("./admin/Components/BookingAndTicket/RefundedTickets/RefundedTickets"),
);
const CancelledTickets = lazy(() =>
  import(
    "./admin/Components/BookingAndTicket/CancelledTickets/CancelledTickets"
  ),
);
const InvalidTickets = lazy(() =>
  import("./admin/Components/BookingAndTicket/InvalidTickets/InvalidTickets"),
);
const ReIssuedTickets = lazy(() =>
  import("./admin/Components/BookingAndTicket/ReIssuedTickets/ReIssuedTickets"),
);
const AutoIssuedTickets = lazy(() =>
  import(
    "./admin/Components/BookingAndTicket/AutoIssuedTickets/AutoIssuedTickets"
  ),
);
const DynamicMarkup = lazy(() =>
  import("./admin/Components/Markup/DynamicMarkup/DynamicMarkup"),
);
const PaymentMethodCardInformation = lazy(() =>
  import(
    "./admin/Components/Payment/PaymentMethodCardInformation/PaymentMethodCardInformation"
  ),
);
const Banner = lazy(() =>
  import("./admin/Components/PromotionalActivities/Banner/Banner"),
);
const SpecialCoupon = lazy(() =>
  import("./admin/Components/SpecialCoupon/SpecialCoupon"),
);
const ChangePassword = lazy(() => import("./admin/Pages/Auth/ChangePassword"));
const Menus = lazy(() => import("./admin/Components/Configuration/Menu/Menus"));
const Coupon = lazy(() =>
  import("./admin/Components/PromotionalActivities/Coupon/Coupon"),
);
const CurrencyConversion = lazy(() =>
  import("./admin/Components/Currency Conversion/CurrencyConversion"),
);
const BookingRestrictions = lazy(() =>
  import(
    "./admin/Components/Restrictions/BookingRestrictions/BookingRestrictions"
  ),
);
const DefaultMarkup = lazy(() =>
  import("./admin/Components/Markup/Default Markup/DefaultMarkup"),
);
const PaymentMethod = lazy(() =>
  import("./admin/Components/Payment/PaymentMethod/PaymentMethod"),
);
const TopAirlines = lazy(() =>
  import("./admin/Components/PromotionalActivities/TopAirlines/TopAirlines"),
);
const RoleWiseMenu = lazy(() =>
  import("./admin/Components/Security/RoleWiseMenu/RoleWiseMenu"),
);
const Notifications = lazy(() =>
  import("./admin/Components/Notifications/PushNotification/PushNotification"),
);
const NotificationSetup = lazy(() =>
  import(
    "./admin/Components/Notifications/NotificationSetup/NotificationSetup"
  ),
);
const Supplier = lazy(() =>
  import("./admin/Components/Suppliers/Supplier/Supplier"),
);
const SupplierCommission = lazy(() =>
  import(
    "./admin/Components/Suppliers/SupplierCommission/DefaultSupplierCommission"
  ),
);

// auth
const Login = lazy(() => import("./admin/Pages/Auth/Login"));

//not found page
const Error404 = lazy(() => import("./admin/Pages/Error/Error404"));
const ErrorComponent = lazy(() => import("./admin/Pages/Error/ErrorComponent"));

// dashboard
const HomePage = lazy(() => import("./admin/Pages/Home/HomePage"));

// general module
const Airlines = lazy(() =>
  import("./admin/Components/General/Airlines/Airlines"),
);

// Promotional Activities module
const Campaign = lazy(() =>
  import("./admin/Components/PromotionalActivities/Campaign/Campaign"),
);

// security module
const Roles = lazy(() => import("./admin/Components/Security/Roles"));
const Users = lazy(() => import("./admin/Components/Security/Users/Users"));
const Modules = lazy(() => import("./admin/Components/Security/Modules"));
const Services = lazy(() => import("./admin/Components/Security/Services"));

// configuration module
const Organization = lazy(() =>
  import("./admin/Components/Configuration/Organization/Organization"),
);
const Company = lazy(() =>
  import("./admin/Components/Configuration/Company/Company"),
);
const Branch = lazy(() =>
  import("./admin/Components/Configuration/Branch/Branch"),
);
const Currency = lazy(() =>
  import("./admin/Components/Configuration/Currency/Currency"),
);
const Country = lazy(() =>
  import("./admin/Components/Configuration/Country/Country"),
);

const SupplierType = lazy(() =>
  import("./admin/Components/Configuration/SupplierType/SupplierTypes"),
);

const CheapestFlight = lazy(() =>
  import(
    "./admin/Components/PromotionalActivities/CheapestFlight/CheapestFlight"
  ),
);

// reports

const VoidReport = lazy(() =>
  import("./admin/Components/Reports/Void/VoidReport"),
);
const AirTicketingReport = lazy(() =>
  import("./admin/Components/Reports/AirTicketing/AirTicketingReport"),
);
const RouteWiseReport = lazy(() =>
  import("./admin/Components/Reports/RouteWise/RouteWiseReport"),
);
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
              children: [
                {
                  path: "change-password",
                  element: <ChangePassword />,
                },
                {
                  path: "overview",
                  element: <Overview />,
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
                  path: "supplier-type",
                  element: <SupplierType />,
                },
                {
                  path: "default-supplier-commission",
                  element: <SupplierCommission />,
                },
                {
                  path: "dynamic-supplier-commission",
                  element: <DynamicSupplierCommision />,
                },
                {
                  path: "default-markup",
                  element: <DefaultMarkup />,
                },
                {
                  path: "dynamic-markup",
                  element: <DynamicMarkup />,
                },
                {
                  path: "payment-method",
                  element: <PaymentMethod />,
                },
                {
                  path: "payment-method-card-information",
                  element: <PaymentMethodCardInformation />,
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
                  path: "country",
                  element: <Country />,
                },
                {
                  path: "currency-conversion",
                  element: <CurrencyConversion />,
                },
                {
                  path: "menu",
                  element: <Menus />,
                },
                {
                  path: "banner",
                  element: <Banner />,
                },
                {
                  path: "special-coupon",
                  element: <SpecialCoupon />,
                },
                {
                  path: "booking-restrictions",
                  element: <BookingRestrictions />,
                },
                {
                  path: "push-notification",
                  element: <Notifications />,
                },
                {
                  path: "notification-setup",
                  element: <NotificationSetup />,
                },
                {
                  path: "charge-management",
                  element: <ChargeManagement />,
                },
                {
                  path: "email-template",
                  element: <EmailTemplate />,
                },
                {
                  path: "sms-template",
                  element: <SMSTemplate />,
                },

                {
                  path: "all-tickets",
                  element: <AllTicketsTable />,
                },
                {
                  path: "invoice-registry/:bookingId",
                  element: <InvoiceRegistry />,
                },
                {
                  path: "invoice-registry/:bookingId/split-ticket",
                  element: <SplitTicket />,
                },
                {
                  path: "auto-issued-tickets",
                  element: <AutoIssuedTickets />,
                },
                {
                  path: "auto-issued-tickets",
                  element: <AutoIssuedTickets />,
                },
                {
                  path: "cancelled-tickets",
                  element: <CancelledTickets />,
                },
                {
                  path: "reissued-tickets",
                  element: <ReIssuedTickets />,
                },
                {
                  path: "invalid-tickets",
                  element: <InvalidTickets />,
                },
                {
                  path: "refunded-tickets",
                  element: <RefundedTickets />,
                },
                {
                  path: "void-tickets",
                  element: <VoidTickets />,
                },
                {
                  path: "cancelled-bookings",
                  element: <CancelledBookings />,
                },
                {
                  path: "failed-auto-tickets",
                  element: <FailedAutoTickets />,
                },
                {
                  path: "refund-requests",
                  element: <RefundRequests />,
                },
                {
                  path: "reissue-requests",
                  element: <ReissueRequests />,
                },
                {
                  path: "failed-payments",
                  element: <FailedPayments />,
                },
                {
                  path: "escalated-tickets",
                  element: <EscalatedTickets />,
                },
                {
                  path: "manually-issued-tickets",
                  element: <ManuallyIssuedTickets />,
                },
                {
                  path: "cheapest-flight",
                  element: <CheapestFlight />,
                },
                {
                  path: "void-report",
                  element: <VoidReport />,
                },
                {
                  path: "sales-flight",
                  element: <SalesFlight />,
                },
                {
                  path: "flown-ticket-pnr",
                  element: <FlownTicketPnr />,
                },
                {
                  path: "reissue-report",
                  element: <ReissueReport />,
                },
                {
                  path: "refund-report",
                  element: <RefundReport />,
                },
                {
                  path: "air-ticketing",
                  element: <AirTicketingReport />,
                },
                {
                  path: "route-wise-report",
                  element: <RouteWiseReport />,
                },
                {
                  path: "supplier-wise-report",
                  element: <SupplierWiseReport />,
                },
                {
                  path: "booking-ratio-report",
                  element: <BookingRatioReport />,
                },
                {
                  path: "purchase-report",
                  element: <PurchaseReport />,
                },
                {
                  path: "refund-report-customer",
                  element: <RefundReportCustomer />,
                },
                {
                  path: "ticket-moderation",
                  element: <TicketModeration />,
                },
                {
                  path: "pending-manual-ticket",
                  element: <PendingManualTicket />,
                },
                {
                  path: "pending-manual-refund",
                  element: <PendingManualRefund />,
                },

                // not found page
                {
                  path: "*",
                  element: <Error404 />,
                },
              ],
            },
          ],
        },
      ],
      errorElement: <ErrorComponent />,
    },
  ]);

  return <RouterProvider router={router} />;
};

export default MainApp;
