import { lazy } from '@loadable/component';

/**
Always convert imports to lazy imports
**/
//#region Components Lazy Imports

// ---- Admin Panel
// -- Admin
const Organization = lazy(() => import('./pages/AdminPanel/Organization.jsx'));
const TransactionLogs = lazy(
  () => import('./pages/AdminPanel/TransactionLogs.jsx')
);
const DatabaseAuditLogs = lazy(
  () => import('./pages/AdminPanel/DatabaseAuditLogs.jsx')
);

// -- General
const CommonSupplier = lazy(
  () => import('./pages/AdminPanel/CommonSupplier.jsx')
);
const AirlineWiseSalesReport = lazy(
  () => import('./pages/Flight/AirlineWiseSalesReport.jsx')
);
const RouteWiseSalesReport = lazy(
  () => import('./pages/Flight/RouteWiseSalesReport.jsx')
);
const SupplierWiseSalesReport = lazy(
  () => import('./pages/Flight/SupplierWiseSalesReport.jsx')
);
const PaymentMethodBankInformation = lazy(
  () =>
    import(
      './components/Payment/PaymentMethodBankInformation/PaymentMethodBankInformation'
    )
);
const B2CUserList = lazy(
  () => import('./pages/AdminPanel/B2CUser/B2CUserList.jsx')
);
const B2CUserHistory = lazy(
  () => import('./pages/AdminPanel/B2CUser/History/B2CUserHistory.jsx')
);
const HotDeals = lazy(() => import('./pages/AdminPanel/HotDeals.jsx'));
const SpecialOffer = lazy(() => import('./pages/AdminPanel/SpecialOffer.jsx'));
const HolidayPackages = lazy(
  () => import('./pages/AdminPanel/HolidayPackages.jsx')
);
const FailedAutoTickets = lazy(
  () => import('./pages/Flight/FailedAutoTickets.jsx')
);
const RefundRequests = lazy(() => import('./pages/Flight/RefundRequests.jsx'));
const ReissueRequests = lazy(() => import('./pages/Flight/ReissueRequests'));
const AllTicketsTable = lazy(
  () => import('./pages/Flight/AllTicketsTable.jsx')
);
const InvoiceRegistry = lazy(
  () => import('./pages/Flight/InvoiceRegistry.jsx')
);
const SplitTicket = lazy(() => import('./pages/Flight/SplitTicket.jsx'));
const CancelledBookings = lazy(
  () => import('./pages/Flight/CancelledBookings.jsx')
);
const ChargeManagement = lazy(
  () => import('./pages/Flight/ChargeManagement.jsx')
);
const EmailTemplate = lazy(
  () => import('./pages/AdminPanel/EmailTemplate.jsx')
);
const HeroBanner = lazy(() => import('./pages/AdminPanel/HeroBanner.jsx'));
const SMSTemplate = lazy(() => import('./pages/AdminPanel/SMSTemplate.jsx'));
const EscalatedTickets = lazy(
  () => import('./pages/Flight/EscalatedTickets.jsx')
);
const FailedPayments = lazy(() => import('./pages/Flight/FailedPayments.jsx'));
const ManuallyIssuedTickets = lazy(
  () => import('./pages/Flight/ManuallyIssuedTickets.jsx')
);
const DynamicSupplierCommision = lazy(
  () => import('./pages/Flight/DynamicSupplierCommision.jsx')
);
const Overview = lazy(() => import('./pages/Flight/Overview.jsx'));
const FlownTicketReport = lazy(
  () => import('./pages/Flight/FlownTicketReport.jsx')
);
const RefundReport = lazy(() => import('./pages/Flight/RefundReport.jsx'));

const PendingManualRefund = lazy(
  () => import('./pages/Flight/PendingManualRefund.jsx')
);
const ReissueReport = lazy(() => import('./pages/Flight/ReissueReport.jsx'));
const TicketModeration = lazy(
  () => import('./components/ActionCenter/TicketModeration/TicketModeration')
);
const PendingManualTicket = lazy(
  () =>
    import('./components/ActionCenter/PendingManualTicket/PendingManualTicket')
);
const VoidTickets = lazy(
  () => import('./components/BookingAndTicket/VoidTickets/VoidTickets')
);
const RefundedTickets = lazy(
  () => import('./components/BookingAndTicket/RefundedTickets/RefundedTickets')
);
const CancelledTickets = lazy(
  () =>
    import('./components/BookingAndTicket/CancelledTickets/CancelledTickets')
);
const InvalidTickets = lazy(
  () => import('./components/BookingAndTicket/InvalidTickets/InvalidTickets')
);
const ReIssuedTickets = lazy(
  () => import('./components/BookingAndTicket/ReIssuedTickets/ReIssuedTickets')
);
const AutoIssuedTickets = lazy(
  () =>
    import('./components/BookingAndTicket/AutoIssuedTickets/AutoIssuedTickets')
);
const DynamicMarkup = lazy(
  () => import('./components/Markup/DynamicMarkup/DynamicMarkup')
);
const PaymentMethodCardInformation = lazy(
  () =>
    import(
      './components/Payment/PaymentMethodCardInformation/PaymentMethodCardInformation'
    )
);
const Banner = lazy(
  () => import('./components/PromotionalActivities/Banner/Banner')
);
const SpecialCoupon = lazy(
  () => import('./components/SpecialCoupon/SpecialCoupon')
);
const Coupon = lazy(
  () => import('./components/PromotionalActivities/Coupon/Coupon')
);
const CurrencyConversion = lazy(
  () => import('./components/CurrencyConversion/CurrencyConversion')
);
const BookingRestrictions = lazy(
  () =>
    import('./components/Restrictions/BookingRestrictions/BookingRestrictions')
);
const DefaultMarkup = lazy(
  () => import('./components/Markup/DefaultMarkup/DefaultMarkup')
);
const PaymentMethod = lazy(
  () => import('./pages/AdminPanel/PaymentMethod.jsx')
);
const TopAirlines = lazy(
  () => import('./components/PromotionalActivities/TopAirlines/TopAirlines')
);
const Notifications = lazy(
  () => import('./components/Notifications/PushNotification/PushNotification')
);
const NotificationSetup = lazy(
  () => import('./components/Notifications/NotificationSetup/NotificationSetup')
);
const Supplier = lazy(() => import('./components/Suppliers/Supplier/Supplier'));
const SupplierCommission = lazy(
  () =>
    import(
      './components/Suppliers/SupplierCommission/DefaultSupplierCommission'
    )
);

// general module
const Airlines = lazy(() => import('./pages/AdminPanel/Airlines.jsx'));

// Promotional Activities module
const Campaign = lazy(
  () => import('./components/PromotionalActivities/Campaign/Campaign')
);

// configuration module
const PromotionalBanner = lazy(
  () => import('./pages/Flight/PromotionalBanner.jsx')
);
const Company = lazy(() => import('./pages/AdminPanel/Company.jsx'));
const Branch = lazy(() => import('./pages/AdminPanel/Branch.jsx'));
const Currency = lazy(
  () => import('./components/Configuration/Currency/Currency')
);
const Country = lazy(() => import('./pages/AdminPanel/Country.jsx'));

const SupplierType = lazy(
  () => import('./components/Configuration/SupplierType/SupplierTypes')
);

const CheapestFlight = lazy(
  () =>
    import('./components/PromotionalActivities/CheapestFlight/CheapestFlight')
);

// reports

const VoidReport = lazy(() => import('./pages/Flight/VoidReport.jsx'));
const AirTicketingReport = lazy(
  () => import('./pages/Flight/AirTicketingReport.jsx')
);
const TicketImportByPNR = lazy(
  () =>
    import(
      './components/BookingAndTicket/AllTickets/TicketImport/TicketImportByPNR'
    )
);

const RBDWiseSalesReport = lazy(
  () => import('./pages/Flight/RBDWiseSalesReport.jsx')
);

const TicketIssueReport = lazy(
  () => import('./pages/Flight/TicketIssueReport.jsx')
);
const Blogs = lazy(() => import('./pages/AdminPanel/Blogs.jsx'));
const B2CService = lazy(() => import('./pages/AdminPanel/B2CService.jsx'));
const DynamicDiscount = lazy(
  () => import('./pages/Flight/DynamicDiscount.jsx')
);
const PaymentTransaction = lazy(
  () => import('./pages/AdminPanel/Payment/PaymentTransaction.jsx')
);
const PaymentReceived = lazy(
  () => import('./pages/AdminPanel/Payment/PaymentReceived.jsx')
);
const PaymentReceivedAll = lazy(
  () => import('./pages/AdminPanel/Payment/PaymentReceivedAll.jsx')
);
const GeneralConfiguration = lazy(
  () => import('./pages/AdminPanel/GeneralConfiguration.jsx')
);
const PaymentSummaryReport = lazy(
  () => import('./pages/AdminPanel/Payment/PaymentSummaryReport.jsx')
);
const ManualRefund = lazy(
  () => import('./pages/AdminPanel/Refund/ManualRefund.jsx')
);
const RefundDetails = lazy(
  () => import('./pages/AdminPanel/Refund/RefundDetails.jsx')
);
const ToBeRefund = lazy(
  () => import('./pages/AdminPanel/Refund/ToBeRefund.jsx')
);
//#endregion

const FlightRoutes = [
  {
    path: 'overview',
    element: <Overview />
  },
  {
    path: 'organization',
    element: <Organization />
  },
  {
    path: 'company',
    element: <Company />
  },
  {
    path: 'transaction-logs',
    element: <TransactionLogs />
  },
  {
    path: 'database-audit-logs',
    element: <DatabaseAuditLogs />
  },
  {
    path: 'branch',
    element: <Branch />
  },
  {
    path: 'airlines',
    element: <Airlines />
  },
  {
    path: 'supplier',
    element: <Supplier />
  },
  {
    path: 'supplier-type',
    element: <SupplierType />
  },
  {
    path: 'default-supplier-commission',
    element: <SupplierCommission />
  },
  {
    path: 'dynamic-supplier-commission',
    element: <DynamicSupplierCommision />
  },
  {
    path: 'default-markup',
    element: <DefaultMarkup />
  },
  {
    path: 'dynamic-markup',
    element: <DynamicMarkup />
  },
  {
    path: 'payment-method',
    element: <PaymentMethod />
  },
  {
    path: 'payment-method-bank-information',
    element: <PaymentMethodBankInformation />
  },
  {
    path: 'payment-method-card-information',
    element: <PaymentMethodCardInformation />
  },
  {
    path: 'campaign',
    element: <Campaign />
  },
  {
    path: 'coupon',
    element: <Coupon />
  },
  {
    path: 'top-airlines',
    element: <TopAirlines />
  },
  {
    path: 'currency',
    element: <Currency />
  },
  {
    path: 'country',
    element: <Country />
  },
  {
    path: 'currency-conversion',
    element: <CurrencyConversion />
  },
  {
    path: 'banner',
    element: <Banner />
  },
  {
    path: 'special-coupon',
    element: <SpecialCoupon />
  },
  {
    path: 'booking-restrictions',
    element: <BookingRestrictions />
  },
  {
    path: 'push-notification',
    element: <Notifications />
  },
  {
    path: 'notification-setup',
    element: <NotificationSetup />
  },
  {
    path: 'charge-management',
    element: <ChargeManagement />
  },
  {
    path: 'email-template',
    element: <EmailTemplate />
  },
  {
    path: 'sms-template',
    element: <SMSTemplate />
  },

  {
    path: 'all-tickets',
    element: <AllTicketsTable />
  },
  {
    path: ':parentMenu/invoice-registry/:bookingId',
    element: <InvoiceRegistry />
  },
  {
    path: ':parentMenu/invoice-registry/:bookingId/split-ticket',
    element: <SplitTicket />
  },
  {
    path: ':parentMenu/invoice-registry/:bookingId/mark-as-issued',
    element: <TicketImportByPNR />
  },
  {
    path: ':parentMenu/invoice-registry/:bookingId/mark-as-reissued',
    element: <TicketImportByPNR />
  },
  {
    path: 'auto-issued-tickets',
    element: <AutoIssuedTickets />
  },
  {
    path: 'auto-issued-tickets',
    element: <AutoIssuedTickets />
  },
  {
    path: 'cancelled-tickets',
    element: <CancelledTickets />
  },
  {
    path: 'reissued-tickets',
    element: <ReIssuedTickets />
  },
  {
    path: 'invalid-tickets',
    element: <InvalidTickets />
  },
  {
    path: 'refunded-tickets',
    element: <RefundedTickets />
  },
  {
    path: 'void-tickets',
    element: <VoidTickets />
  },
  {
    path: 'cancelled-bookings',
    element: <CancelledBookings />
  },
  {
    path: 'failed-auto-tickets',
    element: <FailedAutoTickets />
  },
  {
    path: 'refund-requests',
    element: <RefundRequests />
  },
  {
    path: 'reissue-requests',
    element: <ReissueRequests />
  },
  {
    path: 'failed-payments',
    element: <FailedPayments />
  },
  {
    path: 'escalated-tickets',
    element: <EscalatedTickets />
  },
  {
    path: 'manually-issued-tickets',
    element: <ManuallyIssuedTickets />
  },
  {
    path: 'cheapest-flight',
    element: <CheapestFlight />
  },
  {
    path: 'void-report',
    element: <VoidReport />
  },
  {
    path: 'flown-ticket-report',
    element: <FlownTicketReport />
  },
  {
    path: 'reissue-report',
    element: <ReissueReport />
  },
  {
    path: 'refund-report',
    element: <RefundReport />
  },
  {
    path: 'air-ticketing',
    element: <AirTicketingReport />
  },
  {
    path: 'ticket-issue-report',
    element: <TicketIssueReport />
  },
  {
    path: 'ticket-moderation',
    element: <TicketModeration />
  },
  {
    path: 'pending-manual-ticket',
    element: <PendingManualTicket />
  },
  {
    path: 'pending-manual-refund',
    element: <PendingManualRefund />
  },
  {
    path: 'hero-banner',
    element: <HeroBanner />
  },
  {
    path: 'b2c-service',
    element: <B2CService />
  },
  {
    path: 'hot-deals',
    element: <HotDeals />
  },
  {
    path: 'special-offers',
    element: <SpecialOffer />
  },
  {
    path: 'holiday-packages',
    element: <HolidayPackages />
  },
  {
    path: 'airline-wise-sales',
    element: <AirlineWiseSalesReport />
  },
  {
    path: 'route-wise-sales',
    element: <RouteWiseSalesReport />
  },
  {
    path: 'supplier-wise-sales',
    element: <SupplierWiseSalesReport />
  },
  {
    path: 'rbd-wise-sales',
    element: <RBDWiseSalesReport />
  },
  {
    path: 'dynamic-discount',
    element: <DynamicDiscount />
  },
  {
    path: 'common-supplier',
    element: <CommonSupplier />
  },
  {
    path: 'blogs',
    element: <Blogs />
  },
  {
    path: 'payment-received',
    element: <PaymentReceived />
  },
  {
    path: 'payment-summary-report',
    element: <PaymentSummaryReport />
  },
  {
    path: 'payment-transaction',
    element: <PaymentTransaction />
  },
  {
    path: 'payment-received-all',
    element: <PaymentReceivedAll />
  },
  {
    path: 'promotional-banner',
    element: <PromotionalBanner />
  },
  {
    path: 'general-configuration',
    element: <GeneralConfiguration />
  },
  {
    path: 'to-be-refund-list',
    element: <ToBeRefund />
  },
  {
    path: 'manual-refund',
    element: <ManualRefund />
  },
  {
    path: 'refund-details',
    element: <RefundDetails />
  },
  {
    path: '/b2c-user-list',
    children: [
      {
        path: '',
        element: <B2CUserList />
      },
      {
        path: ':id',
        element: <B2CUserHistory />
      }
    ]
  }
];

export default FlightRoutes;
