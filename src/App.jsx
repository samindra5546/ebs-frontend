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
  import(
    "./flight/components/ActionCenter/FailedAutoTickets/FailedAutoTickets"
  ),
);
const RefundRequests = lazy(() =>
  import("./flight/components/ActionCenter/RefundRequests/RefundRequests"),
);
const ReissueRequests = lazy(() =>
  import("./flight/components/ActionCenter/ReissueRequests/ReissueRequests"),
);
const AllTicketsTable = lazy(() =>
  import(
    "./flight/components/BookingAndTicket/AllTickets/AllTickets/AllTicketsTable"
  ),
);
const InvoiceRegistry = lazy(() =>
  import(
    "./flight/components/BookingAndTicket/AllTickets/AllTickets/InvoiceRegistry"
  ),
);
const SplitTicket = lazy(() =>
  import(
    "./flight/components/BookingAndTicket/AllTickets/SplitTicket/SplitTicket"
  ),
);
const CancelledBookings = lazy(() =>
  import(
    "./flight/components/BookingAndTicket/CancelledBookings/CancelledBookings"
  ),
);
const ChargeManagement = lazy(() =>
  import("./flight/components/ChargeManagement/ChargeManagement"),
);
const EmailTemplate = lazy(() =>
  import("./flight/components/Configuration/EmailTemplate/EmailTemplate"),
);
const SMSTemplate = lazy(() =>
  import("./flight/components/Configuration/SMSTemplate/SMSTemplate"),
);
const EscalatedTickets = lazy(() =>
  import("./flight/components/PotentialLeads/EscalatedTicket/EscalatedTickets"),
);
const FailedPayments = lazy(() =>
  import("./flight/components/PotentialLeads/FailedPayments/FailedPayments"),
);
const ManuallyIssuedTickets = lazy(() =>
  import(
    "./flight/components/PotentialLeads/ManuallyIssuedTicket/ManuallyIssuedTickets"
  ),
);
const DynamicSupplierCommision = lazy(() =>
  import(
    "./flight/components/Suppliers/DynamicSupplierCommision/DynamicSupplierCommision"
  ),
);
const ChangeDefaultPassword = lazy(() =>
  import("./flight/pages/Auth/ChangeDefaultPassword"),
);
const Overview = lazy(() => import("./flight/pages/Overview/Overview"));
const FlownTicketPnr = lazy(() =>
  import("./flight/pages/Reports/FlownTicketPnr"),
);
const RefundReport = lazy(() => import("./flight/pages/Reports/RefundReport"));

const PendingManualRefund = lazy(() =>
  import(
    "./flight/components/ActionCenter/PendingManualRefund/PendingManualRefund"
  ),
);
const ReissueReport = lazy(() =>
  import("./flight/pages/Reports/ReissueReport"),
);
const TicketModeration = lazy(() =>
  import("./flight/components/ActionCenter/TicketModeration/TicketModeration"),
);
const PendingManualTicket = lazy(() =>
  import(
    "./flight/components/ActionCenter/PendingManualTicket/PendingManualTicket"
  ),
);
const RefundReportCustomer = lazy(() =>
  import("./flight/pages/Reports/RefundReportCustomer"),
);
const PurchaseReport = lazy(() =>
  import("./flight/pages/Reports/PurchaseReport"),
);
const BookingRatioReport = lazy(() =>
  import("./flight/pages/Reports/BookingRatioReport"),
);
const SupplierWiseReport = lazy(() =>
  import("./flight/pages/Reports/SupplierWiseReport"),
);
const SalesFlight = lazy(() => import("./flight/pages/Reports/SalesFlight"));
const VoidTickets = lazy(() =>
  import("./flight/components/BookingAndTicket/VoidTickets/VoidTickets"),
);
const RefundedTickets = lazy(() =>
  import(
    "./flight/components/BookingAndTicket/RefundedTickets/RefundedTickets"
  ),
);
const CancelledTickets = lazy(() =>
  import(
    "./flight/components/BookingAndTicket/CancelledTickets/CancelledTickets"
  ),
);
const InvalidTickets = lazy(() =>
  import("./flight/components/BookingAndTicket/InvalidTickets/InvalidTickets"),
);
const ReIssuedTickets = lazy(() =>
  import(
    "./flight/components/BookingAndTicket/ReIssuedTickets/ReIssuedTickets"
  ),
);
const AutoIssuedTickets = lazy(() =>
  import(
    "./flight/components/BookingAndTicket/AutoIssuedTickets/AutoIssuedTickets"
  ),
);
const DynamicMarkup = lazy(() =>
  import("./flight/components/Markup/DynamicMarkup/DynamicMarkup"),
);
const PaymentMethodCardInformation = lazy(() =>
  import(
    "./flight/components/Payment/PaymentMethodCardInformation/PaymentMethodCardInformation"
  ),
);
const Banner = lazy(() =>
  import("./flight/components/PromotionalActivities/Banner/Banner"),
);
const SpecialCoupon = lazy(() =>
  import("./flight/components/SpecialCoupon/SpecialCoupon"),
);
const ChangePassword = lazy(() => import("./flight/pages/Auth/ChangePassword"));
const Menus = lazy(() =>
  import("./flight/components/Configuration/Menu/Menus"),
);
const Coupon = lazy(() =>
  import("./flight/components/PromotionalActivities/Coupon/Coupon"),
);
const CurrencyConversion = lazy(() =>
  import("./flight/components/Currency Conversion/CurrencyConversion"),
);
const BookingRestrictions = lazy(() =>
  import(
    "./flight/components/Restrictions/BookingRestrictions/BookingRestrictions"
  ),
);
const DefaultMarkup = lazy(() =>
  import("./flight/components/Markup/Default Markup/DefaultMarkup"),
);
const PaymentMethod = lazy(() =>
  import("./flight/components/Payment/PaymentMethod/PaymentMethod"),
);
const TopAirlines = lazy(() =>
  import("./flight/components/PromotionalActivities/TopAirlines/TopAirlines"),
);
const RoleWiseMenu = lazy(() =>
  import("./flight/components/Security/RoleWiseMenu/RoleWiseMenu"),
);
const Notifications = lazy(() =>
  import("./flight/components/Notifications/PushNotification/PushNotification"),
);
const NotificationSetup = lazy(() =>
  import(
    "./flight/components/Notifications/NotificationSetup/NotificationSetup"
  ),
);
const Supplier = lazy(() =>
  import("./flight/components/Suppliers/Supplier/Supplier"),
);
const SupplierCommission = lazy(() =>
  import(
    "./flight/components/Suppliers/SupplierCommission/DefaultSupplierCommission"
  ),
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

// general module
const Airlines = lazy(() =>
  import("./flight/components/General/Airlines/Airlines"),
);

// Promotional Activities module
const Campaign = lazy(() =>
  import("./flight/components/PromotionalActivities/Campaign/Campaign"),
);

// security module
const Roles = lazy(() => import("./flight/components/Security/Roles"));
const Users = lazy(() => import("./flight/components/Security/Users/Users"));
const Modules = lazy(() => import("./flight/components/Security/Modules"));
const Services = lazy(() => import("./flight/components/Security/Services"));

// configuration module
const Organization = lazy(() =>
  import("./flight/components/Configuration/Organization/Organization"),
);
const Company = lazy(() =>
  import("./flight/components/Configuration/Company/Company"),
);
const Branch = lazy(() =>
  import("./flight/components/Configuration/Branch/Branch"),
);
const Currency = lazy(() =>
  import("./flight/components/Configuration/Currency/Currency"),
);
const Country = lazy(() =>
  import("./flight/components/Configuration/Country/Country"),
);

const SupplierType = lazy(() =>
  import("./flight/components/Configuration/SupplierType/SupplierTypes"),
);

const CheapestFlight = lazy(() =>
  import(
    "./flight/components/PromotionalActivities/CheapestFlight/CheapestFlight"
  ),
);

// reports

const VoidReport = lazy(() =>
  import("./flight/components/Reports/Void/VoidReport"),
);
const AirTicketingReport = lazy(() =>
  import("./flight/components/Reports/AirTicketing/AirTicketingReport"),
);
const RouteWiseReport = lazy(() =>
  import("./flight/components/Reports/RouteWise/RouteWiseReport"),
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
