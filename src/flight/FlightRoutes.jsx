import { lazy } from "@loadable/component";
import DynamicDiscount from "./components/Markup/DynamicDiscount/DynamicDiscount";
import TicketIssueReport from "./components/Reports/TicketIssueReport/TicketIssueReport";
import B2CService from "./pages/Features/B2CService";
import AirlinesWiseSalesReports from "./pages/Reports/AirlinesWiseSalesReports";
import RoutesWiseSalesReports from "./pages/Reports/RoutesWiseSalesReports";
import SuppliersWiseSalesReports from "./pages/Reports/SupplierWiseSalesReports.jsx";
const RBDWiseSalesReport = lazy(() =>
  import("./pages/Reports/RBDWiseSalesReport.jsx"),
);

/**
Always convert imports to lazy imports
**/
//#region Components Lazy Imports

// ---- Admin Panel
// -- Admin
const Organization = lazy(() =>
  import("./pages/AdminPanel/Admin/Organization"),
);

// -- General
const CommonSupplier = lazy(() =>
  import("./pages/AdminPanel/General/CommonSupplier"),
);

const PaymentMethodBankInformation = lazy(() =>
  import(
    "./components/Payment/PaymentMethodBankInformation/PaymentMethodBankInformation"
  ),
);
const HotDeals = lazy(() => import("./pages/Features/HotDeals"));
const SpecialOffer = lazy(() => import("./pages/Features/SpecialOffer"));
const HolidayPackages = lazy(() => import("./pages/Features/HolidayPackages"));
const FailedAutoTickets = lazy(() =>
  import("./components/ActionCenter/FailedAutoTickets/FailedAutoTickets"),
);
const RefundRequests = lazy(() =>
  import("./components/ActionCenter/RefundRequests/RefundRequests"),
);
const ReissueRequests = lazy(() =>
  import("./components/ActionCenter/ReissueRequests/ReissueRequests"),
);
const AllTicketsTable = lazy(() =>
  import("./components/BookingAndTicket/AllTickets/AllTickets/AllTicketsTable"),
);
const InvoiceRegistry = lazy(() =>
  import("./components/BookingAndTicket/AllTickets/AllTickets/InvoiceRegistry"),
);
const SplitTicket = lazy(() =>
  import("./components/BookingAndTicket/AllTickets/SplitTicket/SplitTicket"),
);
const CancelledBookings = lazy(() =>
  import("./components/BookingAndTicket/CancelledBookings/CancelledBookings"),
);
const ChargeManagement = lazy(() =>
  import("./components/ChargeManagement/ChargeManagement"),
);
const EmailTemplate = lazy(() =>
  import("./components/Configuration/EmailTemplate/EmailTemplate"),
);
const HeroBanner = lazy(() =>
  import("./components/Configuration/HeroBanner/HeroBanner"),
);
const SMSTemplate = lazy(() =>
  import("./components/Configuration/SMSTemplate/SMSTemplate"),
);
const EscalatedTickets = lazy(() =>
  import("./components/PotentialLeads/EscalatedTicket/EscalatedTickets"),
);
const FailedPayments = lazy(() =>
  import("./components/PotentialLeads/FailedPayments/FailedPayments"),
);
const ManuallyIssuedTickets = lazy(() =>
  import(
    "./components/PotentialLeads/ManuallyIssuedTicket/ManuallyIssuedTickets"
  ),
);
const DynamicSupplierCommision = lazy(() =>
  import(
    "./components/Suppliers/DynamicSupplierCommision/DynamicSupplierCommision"
  ),
);
const Overview = lazy(() => import("./pages/Overview/Overview"));
const FlownTicketReport = lazy(() =>
  import("./pages/Reports/FlownTicketReport"),
);
const RefundReport = lazy(() => import("./pages/Reports/RefundReport"));

const PendingManualRefund = lazy(() =>
  import("./components/ActionCenter/PendingManualRefund/PendingManualRefund"),
);
const ReissueReport = lazy(() => import("./pages/Reports/ReissueReport"));
const TicketModeration = lazy(() =>
  import("./components/ActionCenter/TicketModeration/TicketModeration"),
);
const PendingManualTicket = lazy(() =>
  import("./components/ActionCenter/PendingManualTicket/PendingManualTicket"),
);
const RefundReportCustomer = lazy(() =>
  import("./pages/Reports/RefundReportCustomer"),
);
const PurchaseReport = lazy(() => import("./pages/Reports/PurchaseReport"));
const BookingRatioReport = lazy(() =>
  import("./pages/Reports/BookingRatioReport"),
);
const SupplierWiseReport = lazy(() =>
  import("./pages/Reports/SupplierWiseReport"),
);
const SalesFlight = lazy(() => import("./pages/Reports/SalesFlight"));
const VoidTickets = lazy(() =>
  import("./components/BookingAndTicket/VoidTickets/VoidTickets"),
);
const RefundedTickets = lazy(() =>
  import("./components/BookingAndTicket/RefundedTickets/RefundedTickets"),
);
const CancelledTickets = lazy(() =>
  import("./components/BookingAndTicket/CancelledTickets/CancelledTickets"),
);
const InvalidTickets = lazy(() =>
  import("./components/BookingAndTicket/InvalidTickets/InvalidTickets"),
);
const ReIssuedTickets = lazy(() =>
  import("./components/BookingAndTicket/ReIssuedTickets/ReIssuedTickets"),
);
const AutoIssuedTickets = lazy(() =>
  import("./components/BookingAndTicket/AutoIssuedTickets/AutoIssuedTickets"),
);
const DynamicMarkup = lazy(() =>
  import("./components/Markup/DynamicMarkup/DynamicMarkup"),
);
const PaymentMethodCardInformation = lazy(() =>
  import(
    "./components/Payment/PaymentMethodCardInformation/PaymentMethodCardInformation"
  ),
);
const Banner = lazy(() =>
  import("./components/PromotionalActivities/Banner/Banner"),
);
const SpecialCoupon = lazy(() =>
  import("./components/SpecialCoupon/SpecialCoupon"),
);
const Menus = lazy(() => import("./components/Configuration/Menu/Menus"));
const Coupon = lazy(() =>
  import("./components/PromotionalActivities/Coupon/Coupon"),
);
const CurrencyConversion = lazy(() =>
  import("./components/CurrencyConversion/CurrencyConversion"),
);
const BookingRestrictions = lazy(() =>
  import("./components/Restrictions/BookingRestrictions/BookingRestrictions"),
);
const DefaultMarkup = lazy(() =>
  import("./components/Markup/DefaultMarkup/DefaultMarkup"),
);
const PaymentMethod = lazy(() =>
  import("./components/Payment/PaymentMethod/PaymentMethod"),
);
const TopAirlines = lazy(() =>
  import("./components/PromotionalActivities/TopAirlines/TopAirlines"),
);
const RoleWiseMenu = lazy(() =>
  import("./components/Security/RoleWiseMenu/RoleWiseMenu"),
);
const Notifications = lazy(() =>
  import("./components/Notifications/PushNotification/PushNotification"),
);
const NotificationSetup = lazy(() =>
  import("./components/Notifications/NotificationSetup/NotificationSetup"),
);
const Supplier = lazy(() => import("./components/Suppliers/Supplier/Supplier"));
const SupplierCommission = lazy(() =>
  import("./components/Suppliers/SupplierCommission/DefaultSupplierCommission"),
);

// general module
const Airlines = lazy(() => import("./components/General/Airlines/Airlines"));

// Promotional Activities module
const Campaign = lazy(() =>
  import("./components/PromotionalActivities/Campaign/Campaign"),
);

// security module
const Roles = lazy(() => import("./components/Security/Roles"));
const Users = lazy(() => import("./components/Security/Users/Users"));
const Modules = lazy(() => import("./components/Security/Modules"));
const Services = lazy(() => import("./components/Security/Services"));

// configuration module
const Company = lazy(() =>
  import("./components/Configuration/Company/Company"),
);
const Branch = lazy(() => import("./components/Configuration/Branch/Branch"));
const Currency = lazy(() =>
  import("./components/Configuration/Currency/Currency"),
);
const Country = lazy(() =>
  import("./components/Configuration/Country/Country"),
);

const SupplierType = lazy(() =>
  import("./components/Configuration/SupplierType/SupplierTypes"),
);

const CheapestFlight = lazy(() =>
  import("./components/PromotionalActivities/CheapestFlight/CheapestFlight"),
);

// reports

const VoidReport = lazy(() => import("./components/Reports/Void/VoidReport"));
const AirTicketingReport = lazy(() =>
  import("./components/Reports/AirTicketing/AirTicketingReport"),
);
const RouteWiseReport = lazy(() =>
  import("./components/Reports/RouteWise/RouteWiseReport"),
);
const TicketImportByPNR = lazy(() =>
  import(
    "./components/BookingAndTicket/AllTickets/TicketImport/TicketImportByPNR"
  ),
);
//#endregion

const FlightRoutes = [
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
    path: "payment-method-bank-information",
    element: <PaymentMethodBankInformation />,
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
    path: ":parentMenu/invoice-registry/:bookingId",
    element: <InvoiceRegistry />,
  },
  {
    path: ":parentMenu/invoice-registry/:bookingId/split-ticket",
    element: <SplitTicket />,
  },
  {
    path: ":parentMenu/invoice-registry/:bookingId/mark-as-issued",
    element: <TicketImportByPNR />,
  },
  {
    path: ":parentMenu/invoice-registry/:bookingId/mark-as-reissued",
    element: <TicketImportByPNR />,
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
    path: "flown-ticket-report",
    element: <FlownTicketReport />,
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
    path: "ticket-issue-report",
    element: <TicketIssueReport />,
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
  {
    path: "hero-banner",
    element: <HeroBanner />,
  },
  {
    path: "b2c-service",
    element: <B2CService />,
  },
  {
    path: "hot-deals",
    element: <HotDeals />,
  },
  {
    path: "special-offers",
    element: <SpecialOffer />,
  },
  {
    path: "holiday-packages",
    element: <HolidayPackages />,
  },
  {
    path: "airlines-wise-sales",
    element: <AirlinesWiseSalesReports />,
  },
  {
    path: "routes-wise-sales",
    element: <RoutesWiseSalesReports />,
  },
  {
    path: "suppliers-wise-sales",
    element: <SuppliersWiseSalesReports />,
  },
  {
    path: "rbd-wise-sales",
    element: <RBDWiseSalesReport />,
  },
  {
    path: "dynamic-discount",
    element: <DynamicDiscount />,
  },
  {
    path: "common-supplier",
    element: <CommonSupplier />,
  },
];

export default FlightRoutes;
