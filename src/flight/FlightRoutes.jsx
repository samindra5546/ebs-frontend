import { lazy } from '@loadable/component';

/**
Always convert imports to lazy imports
**/
//#region Admin Panel Components Lazy Imports
const Organization = lazy(() => import('./pages/AdminPanel/Organization.jsx'));
const TransactionLogs = lazy(
  () => import('./pages/AdminPanel/TransactionLogs.jsx')
);
const DatabaseAuditLogs = lazy(
  () => import('./pages/AdminPanel/DatabaseAuditLogs.jsx')
);

const CommonSupplier = lazy(
  () => import('./pages/AdminPanel/CommonSupplier.jsx')
);
const B2CUserList = lazy(() => import('./pages/AdminPanel/B2CUserList.jsx'));
const B2CUserHistory = lazy(
  () => import('./pages/AdminPanel/B2CUserHistory.jsx')
);
const HotDeals = lazy(() => import('./pages/AdminPanel/HotDeals.jsx'));
const SpecialOffer = lazy(() => import('./pages/AdminPanel/SpecialOffer.jsx'));
const HolidayPackages = lazy(
  () => import('./pages/AdminPanel/HolidayPackages.jsx')
);
const EmailTemplate = lazy(
  () => import('./pages/AdminPanel/EmailTemplate.jsx')
);
const HeroBanner = lazy(() => import('./pages/AdminPanel/HeroBanner.jsx'));
const SMSTemplate = lazy(() => import('./pages/AdminPanel/SMSTemplate.jsx'));
const PaymentMethod = lazy(
  () => import('./pages/AdminPanel/PaymentMethod.jsx')
);
const Notifications = lazy(
  () => import('./pages/AdminPanel/PushNotification.jsx')
);
const NotificationSetup = lazy(
  () => import('./pages/AdminPanel/NotificationSetup.jsx')
);
const PushNotificationPermission = lazy(
  () => import('./pages/AdminPanel/PushNotificationPermission.jsx')
);
const Airlines = lazy(() => import('./pages/AdminPanel/Airlines.jsx'));
const Airports = lazy(() => import('./pages/AdminPanel/Airport.jsx'));
const Company = lazy(() => import('./pages/AdminPanel/Company.jsx'));
const Branch = lazy(() => import('./pages/AdminPanel/Branch.jsx'));
const Country = lazy(() => import('./pages/AdminPanel/Country.jsx'));
const Blogs = lazy(() => import('./pages/AdminPanel/Blogs.jsx'));
const B2CService = lazy(() => import('./pages/AdminPanel/B2CService.jsx'));
const PaymentTransaction = lazy(
  () => import('./pages/AdminPanel/PaymentTransaction.jsx')
);
const PaymentReceived = lazy(
  () => import('./pages/AdminPanel/PaymentReceived.jsx')
);
const PaymentReceivedAll = lazy(
  () => import('./pages/AdminPanel/PaymentReceivedAll.jsx')
);
const GeneralConfiguration = lazy(
  () => import('./pages/AdminPanel/GeneralConfiguration.jsx')
);
const PaymentSummaryReport = lazy(
  () => import('./pages/AdminPanel/PaymentSummaryReport.jsx')
);
const ManualRefund = lazy(() => import('./pages/AdminPanel/ManualRefund.jsx'));
const RefundDetails = lazy(
  () => import('./pages/AdminPanel/RefundDetails.jsx')
);
const ToBeRefund = lazy(() => import('./pages/AdminPanel/ToBeRefund.jsx'));
//#endregion

//#region Flight Components Lazy Imports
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
  () => import('./pages/Flight/PaymentMethodBankInformation.jsx')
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
  () => import('./pages/Flight/TicketModeration.jsx')
);
const PendingManualTicket = lazy(
  () => import('./pages/Flight/PendingManualTicket.jsx')
);
const VoidTickets = lazy(() => import('./pages/Flight/VoidTickets.jsx'));
const RefundedTickets = lazy(
  () => import('./pages/Flight/RefundedTickets.jsx')
);
const CancelledTickets = lazy(
  () => import('./pages/Flight/CancelledTickets.jsx')
);
const InvalidTickets = lazy(() => import('./pages/Flight/InvalidTickets.jsx'));
const ReIssuedTickets = lazy(
  () => import('./pages/Flight/ReIssuedTickets.jsx')
);
const AutoIssuedTickets = lazy(
  () => import('./pages/Flight/AutoIssuedTickets.jsx')
);
const DynamicMarkup = lazy(() => import('./pages/Flight/DynamicMarkup.jsx'));
const PaymentMethodCardInformation = lazy(
  () => import('./pages/Flight/PaymentMethodCardInformation.jsx')
);
const Banner = lazy(() => import('./pages/Flight/Banner.jsx'));
const SpecialCoupon = lazy(() => import('./pages/Flight/SpecialCoupon.jsx'));
const Coupon = lazy(() => import('./pages/Flight/Coupon.jsx'));
const CurrencyConversion = lazy(
  () => import('./pages/Flight/CurrencyConversion.jsx')
);
const BookingRestrictions = lazy(
  () => import('./pages/Flight/BookingRestrictions.jsx')
);
const DefaultMarkup = lazy(() => import('./pages/Flight/DefaultMarkup.jsx'));
const TopAirlines = lazy(() => import('./pages/Flight/TopAirlines.jsx'));
const Supplier = lazy(() => import('./pages/Flight/Supplier.jsx'));
const DefaultSupplierCommission = lazy(
  () => import('./pages/Flight/DefaultSupplierCommission.jsx')
);

const Campaign = lazy(() => import('./pages/Flight/Campaign.jsx'));

const PromotionalBanner = lazy(
  () => import('./pages/Flight/PromotionalBanner.jsx')
);
const Currency = lazy(() => import('./pages/Flight/Currency.jsx'));

const SupplierType = lazy(() => import('./pages/Flight/SupplierTypes.jsx'));

const CheapestFlight = lazy(() => import('./pages/Flight/CheapestFlight.jsx'));

const VoidReport = lazy(() => import('./pages/Flight/VoidReport.jsx'));
const AirTicketingReport = lazy(
  () => import('./pages/Flight/AirTicketingReport.jsx')
);
const TicketImportByPNR = lazy(
  () => import('./pages/Flight/TicketImportByPNR.jsx')
);

const RBDWiseSalesReport = lazy(
  () => import('./pages/Flight/RBDWiseSalesReport.jsx')
);

const TicketIssueReport = lazy(
  () => import('./pages/Flight/TicketIssueReport.jsx')
);
const DynamicDiscount = lazy(
  () => import('./pages/Flight/DynamicDiscount.jsx')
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
    path: 'airports',
    element: <Airports />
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
    element: <DefaultSupplierCommission />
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
    path: 'push-notification-permission',
    element: <PushNotificationPermission />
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
