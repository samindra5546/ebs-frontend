import { lazy } from '@loadable/component';

/**
Always convert imports to lazy imports
**/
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
    path: 'charge-management',
    element: <ChargeManagement />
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
    path: 'promotional-banner',
    element: <PromotionalBanner />
  }
];

export default FlightRoutes;
