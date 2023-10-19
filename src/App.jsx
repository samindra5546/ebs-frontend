<<<<<<< HEAD
import { lazy } from '@loadable/component'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { onProduction } from './helper/API'
import './scss/main.scss'

// Page Components
import FailedAutoTickets from './admin/Components/ActionCenter/FailedAutoTickets/FailedAutoTickets'
import RefundRequests from './admin/Components/ActionCenter/RefundRequests/RefundRequests'
import ReissueRequests from './admin/Components/ActionCenter/ReissueRequests/ReissueRequests'
import AllTicketsTable from './admin/Components/BookingAndTicket/AllTickets/AllTickets/AllTicketsTable'
import InvoiceRegistry from './admin/Components/BookingAndTicket/AllTickets/AllTickets/InvoiceRegistry'
import SplitTicket from './admin/Components/BookingAndTicket/AllTickets/SplitTicket/SplitTicket'
import CancelledBookings from './admin/Components/BookingAndTicket/CancelledBookings/CancelledBookings'
import ChargeManagement from './admin/Components/ChargeManagement/ChargeManagement'
import EmailTemplate from './admin/Components/Configuration/EmailTemplate/EmailTemplate'
import SMSTemplate from './admin/Components/Configuration/SMSTemplate/SMSTemplate'
import ExpiredBookings from './admin/Components/PotentialLeads/ExpiredBookings/ExpiredBookings'
import FailedBooking from './admin/Components/PotentialLeads/FailedBooking/FailedBooking'
import FailedPayments from './admin/Components/PotentialLeads/FailedPayments/FailedPayments'
import DynamicSupplierCommision from './admin/Components/Suppliers/DynamicSupplierCommision/DynamicSupplierCommision'
import AppOutlets from './admin/Outlets/AppOutlets'
import MainOutlets from './admin/Outlets/MainOutlets'
import RequiredPassOutlets from './admin/Outlets/RequiredPassOutlets'
import ChangeDefaultPassword from './admin/Pages/Auth/ChangeDefaultPassword'
import Overview from './admin/Pages/Overview/Overview'
import FlownTicketPnr from './admin/Pages/Reports/FlownTicketPnr'
import RefundReport from './admin/Pages/Reports/RefundReport'
import Package from './tour/pages/package/Package'
import ChildPolicy from './tour/pages/ChildPolicy'
import GeneralPolicy from '../src/tour/components/general-policy/GeneralPolicy'
import PackageCategory from './tour/pages/PackageCategory'
import PackageTagSetup from './tour/pages/PackageTagSetup'
import RefundPolicySetup from './tour/pages/RefundPolicySetup'
import Location from './tour/pages/Location'
import InquiryResponse from './tour/pages/InquiryResponse'
import GenericInquirySetup from './tour/pages/GenericInquiriesSetup'

const PendingManualRefund = lazy(() => import('./admin/Components/ActionCenter/PendingManualRefund/PendingManualRefund'))
const ReissueReport = lazy(() => import('./admin/Pages/Reports/ReissueReport'))
const TicketModeration = lazy(() => import('./admin/Components/ActionCenter/TicketModeration/TicketModeration'))
const PendingManualTicket = lazy(() => import('./admin/Components/ActionCenter/PendingManualTicket/PendingManualTicket'))
const RefundReportCustomer = lazy(() => import('./admin/Pages/Reports/RefundReportCustomer'))
const PurchaseReport = lazy(() => import('./admin/Pages/Reports/PurchaseReport'))
const BookingRatioReport = lazy(() => import('./admin/Pages/Reports/BookingRatioReport'))
const SupplierWiseReport = lazy(() => import('./admin/Pages/Reports/SupplierWiseReport'))
const SalesFlight = lazy(() => import('./admin/Pages/Reports/SalesFlight'))
const VoidTickets = lazy(() => import('./admin/Components/BookingAndTicket/VoidTickets/VoidTickets'))
const RefundedTickets = lazy(() => import('./admin/Components/BookingAndTicket/RefundedTickets/RefundedTickets'))
const CancelledTickets = lazy(() => import('./admin/Components/BookingAndTicket/CancelledTickets/CancelledTickets'))
const InvalidTickets = lazy(() => import('./admin/Components/BookingAndTicket/InvalidTickets/InvalidTickets'))
const ReIssuedTickets = lazy(() => import('./admin/Components/BookingAndTicket/ReIssuedTickets/ReIssuedTickets'))
const AutoIssuedTickets = lazy(() => import('./admin/Components/BookingAndTicket/AutoIssuedTickets/AutoIssuedTickets'))
const DynamicMarkup = lazy(() => import('./admin/Components/Markup/DynamicMarkup/DynamicMarkup'))
const PaymentMethodCardInformation = lazy(() => import('./admin/Components/Payment/PaymentMethodCardInformation/PaymentMethodCardInformation'))
const Banner = lazy(() => import('./admin/Components/PromotionalActivities/Banner/Banner'))
const SpecialCoupon = lazy(() => import('./admin/Components/SpecialCoupon/SpecialCoupon'))
const ChangePassword = lazy(() => import('./admin/Pages/Auth/ChangePassword'))
const Menus = lazy(() => import('./admin/Components/Configuration/Menu/Menus'))
const Coupon = lazy(() => import('./admin/Components/PromotionalActivities/Coupon/Coupon'))
const CurrencyConversion = lazy(() => import('./admin/Components/Currency Conversion/CurrencyConversion'))
const BookingRestrictions = lazy(() => import('./admin/Components/Restrictions/BookingRestrictions/BookingRestrictions'))
const DefaultMarkup = lazy(() => import('./admin/Components/Markup/Default Markup/DefaultMarkup'))
const PaymentMethod = lazy(() => import('./admin/Components/Payment/PaymentMethod/PaymentMethod'))
const TopAirlines = lazy(() => import('./admin/Components/PromotionalActivities/TopAirlines/TopAirlines'))
const RoleWiseMenu = lazy(() => import('./admin/Components/Security/RoleWiseMenu/RoleWiseMenu'))
const Notifications = lazy(() => import('./admin/Components/Notifications/PushNotification/PushNotification'))
const NotificationSetup = lazy(() => import('./admin/Components/Notifications/NotificationSetup/NotificationSetup'))
const Supplier = lazy(() => import('./admin/Components/Suppliers/Supplier/Supplier'))
const SupplierCommission = lazy(() => import('./admin/Components/Suppliers/SupplierCommission/DefaultSupplierCommission'))

//outlets
const AuthOutlets = lazy(() => import('./admin/Outlets/AuthOutlets'))
=======
import { lazy } from '@loadable/component';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { onProduction } from './helper/API';
import './scss/main.scss';

// Page Components
import FailedAutoTickets from './admin/Components/ActionCenter/FailedAutoTickets/FailedAutoTickets';
import RefundRequests from './admin/Components/ActionCenter/RefundRequests/RefundRequests';
import ReissueRequests from './admin/Components/ActionCenter/ReissueRequests/ReissueRequests';
import AllTicketsTable from './admin/Components/BookingAndTicket/AllTickets/AllTickets/AllTicketsTable';
import InvoiceRegistry from './admin/Components/BookingAndTicket/AllTickets/AllTickets/InvoiceRegistry';
import SplitTicket from './admin/Components/BookingAndTicket/AllTickets/SplitTicket/SplitTicket';
import CancelledBookings from './admin/Components/BookingAndTicket/CancelledBookings/CancelledBookings';
import ChargeManagement from './admin/Components/ChargeManagement/ChargeManagement';
import EmailTemplate from './admin/Components/Configuration/EmailTemplate/EmailTemplate';
import SMSTemplate from './admin/Components/Configuration/SMSTemplate/SMSTemplate';
import ExpiredBookings from './admin/Components/PotentialLeads/ExpiredBookings/ExpiredBookings';
import FailedBooking from './admin/Components/PotentialLeads/FailedBooking/FailedBooking';
import FailedPayments from './admin/Components/PotentialLeads/FailedPayments/FailedPayments';
import DynamicSupplierCommision from './admin/Components/Suppliers/DynamicSupplierCommision/DynamicSupplierCommision';
import AppOutlets from './admin/Outlets/AppOutlets';
import MainOutlets from './admin/Outlets/MainOutlets';
import RequiredPassOutlets from './admin/Outlets/RequiredPassOutlets';
import ChangeDefaultPassword from './admin/Pages/Auth/ChangeDefaultPassword';
import Overview from './admin/Pages/Overview/Overview';
import FlownTicketPnr from './admin/Pages/Reports/FlownTicketPnr';
import RefundReport from './admin/Pages/Reports/RefundReport';
import PackageList from './tour/pages/package/PackageList';
import BookedPackage from './tour/pages/BookedPackage';
import TourDashboard from './tour/pages/TourDashboard';

const PendingManualRefund = lazy(() =>
  import('./admin/Components/ActionCenter/PendingManualRefund/PendingManualRefund'),
);
const ReissueReport = lazy(() => import('./admin/Pages/Reports/ReissueReport'));
const TicketModeration = lazy(() => import('./admin/Components/ActionCenter/TicketModeration/TicketModeration'));
const PendingManualTicket = lazy(() =>
  import('./admin/Components/ActionCenter/PendingManualTicket/PendingManualTicket'),
);
const RefundReportCustomer = lazy(() => import('./admin/Pages/Reports/RefundReportCustomer'));
const PurchaseReport = lazy(() => import('./admin/Pages/Reports/PurchaseReport'));
const BookingRatioReport = lazy(() => import('./admin/Pages/Reports/BookingRatioReport'));
const SupplierWiseReport = lazy(() => import('./admin/Pages/Reports/SupplierWiseReport'));
const SalesFlight = lazy(() => import('./admin/Pages/Reports/SalesFlight'));
const VoidTickets = lazy(() => import('./admin/Components/BookingAndTicket/VoidTickets/VoidTickets'));
const RefundedTickets = lazy(() => import('./admin/Components/BookingAndTicket/RefundedTickets/RefundedTickets'));
const CancelledTickets = lazy(() => import('./admin/Components/BookingAndTicket/CancelledTickets/CancelledTickets'));
const InvalidTickets = lazy(() => import('./admin/Components/BookingAndTicket/InvalidTickets/InvalidTickets'));
const ReIssuedTickets = lazy(() => import('./admin/Components/BookingAndTicket/ReIssuedTickets/ReIssuedTickets'));
const AutoIssuedTickets = lazy(() => import('./admin/Components/BookingAndTicket/AutoIssuedTickets/AutoIssuedTickets'));
const DynamicMarkup = lazy(() => import('./admin/Components/Markup/DynamicMarkup/DynamicMarkup'));
const PaymentMethodCardInformation = lazy(() =>
  import('./admin/Components/Payment/PaymentMethodCardInformation/PaymentMethodCardInformation'),
);
const Banner = lazy(() => import('./admin/Components/PromotionalActivities/Banner/Banner'));
const SpecialCoupon = lazy(() => import('./admin/Components/SpecialCoupon/SpecialCoupon'));
const ChangePassword = lazy(() => import('./admin/Pages/Auth/ChangePassword'));
const Menus = lazy(() => import('./admin/Components/Configuration/Menu/Menus'));
const Coupon = lazy(() => import('./admin/Components/PromotionalActivities/Coupon/Coupon'));
const CurrencyConversion = lazy(() => import('./admin/Components/Currency Conversion/CurrencyConversion'));
const BookingRestrictions = lazy(() =>
  import('./admin/Components/Restrictions/BookingRestrictions/BookingRestrictions'),
);
const DefaultMarkup = lazy(() => import('./admin/Components/Markup/Default Markup/DefaultMarkup'));
const PaymentMethod = lazy(() => import('./admin/Components/Payment/PaymentMethod/PaymentMethod'));
const TopAirlines = lazy(() => import('./admin/Components/PromotionalActivities/TopAirlines/TopAirlines'));
const RoleWiseMenu = lazy(() => import('./admin/Components/Security/RoleWiseMenu/RoleWiseMenu'));
const Notifications = lazy(() => import('./admin/Components/Notifications/PushNotification/PushNotification'));
const NotificationSetup = lazy(() => import('./admin/Components/Notifications/NotificationSetup/NotificationSetup'));
const Supplier = lazy(() => import('./admin/Components/Suppliers/Supplier/Supplier'));
const SupplierCommission = lazy(() =>
  import('./admin/Components/Suppliers/SupplierCommission/DefaultSupplierCommission'),
);

//outlets
const AuthOutlets = lazy(() => import('./admin/Outlets/AuthOutlets'));
>>>>>>> main
// const MainOutlets = lazy(() => import("./admin/Outlets/MainOutlets"));
// const PrivateOutlets = lazy(() => import("./admin/Outlets/AppOutlets"));

// auth
<<<<<<< HEAD
const Login = lazy(() => import('./admin/Pages/Auth/Login'))

//not found page
const Error404 = lazy(() => import('./admin/Pages/Error/Error404'))
const ErrorComponent = lazy(() => import('./admin/Pages/Error/ErrorComponent'))
=======
const Login = lazy(() => import('./admin/Pages/Auth/Login'));

//not found page
const Error404 = lazy(() => import('./admin/Pages/Error/Error404'));
const ErrorComponent = lazy(() => import('./admin/Pages/Error/ErrorComponent'));
>>>>>>> main

//initialize page
// const GetStart = lazy(() => import("./admin/Pages/Auth/GetStart"));

// dashboard
<<<<<<< HEAD
const HomePage = lazy(() => import('./admin/Pages/Home/HomePage'))

// general module
const Airlines = lazy(() => import('./admin/Components/General/Airlines/Airlines'))

// Promotional Activities module
const Campaign = lazy(() => import('./admin/Components/PromotionalActivities/Campaign/Campaign'))

// security module
const Roles = lazy(() => import('./admin/Components/Security/Roles'))
const Users = lazy(() => import('./admin/Components/Security/Users/Users'))
const Modules = lazy(() => import('./admin/Components/Security/Modules'))
const Services = lazy(() => import('./admin/Components/Security/Services'))

// configuration module
const Organization = lazy(() => import('./admin/Components/Configuration/Organization/Organization'))
const Company = lazy(() => import('./admin/Components/Configuration/Company/Company'))
const Branch = lazy(() => import('./admin/Components/Configuration/Branch/Branch'))
const Currency = lazy(() => import('./admin/Components/Configuration/Currency/Currency'))
const Country = lazy(() => import('./admin/Components/Configuration/Country/Country'))

const SupplierType = lazy(() => import('./admin/Components/Configuration/SupplierType/SupplierTypes'))

const CheapestFlight = lazy(() => import('./admin/Components/PromotionalActivities/CheapestFlight/CheapestFlight'))

const PackageBooking = lazy(() => import('./tour/components/package-booking/package-booking.component'))

// reports

const VoidReport = lazy(() => import('./admin/Components/Reports/Void/VoidReport'))
const AirTicketingReport = lazy(() => import('./admin/Components/Reports/AirTicketing/AirTicketingReport'))
const RouteWiseReport = lazy(() => import('./admin/Components/Reports/RouteWise/RouteWiseReport'))
=======
const HomePage = lazy(() => import('./admin/Pages/Home/HomePage'));

// general module
const Airlines = lazy(() => import('./admin/Components/General/Airlines/Airlines'));

// Promotional Activities module
const Campaign = lazy(() => import('./admin/Components/PromotionalActivities/Campaign/Campaign'));

// security module
const Roles = lazy(() => import('./admin/Components/Security/Roles'));
const Users = lazy(() => import('./admin/Components/Security/Users/Users'));
const Modules = lazy(() => import('./admin/Components/Security/Modules'));
const Services = lazy(() => import('./admin/Components/Security/Services'));

// configuration module
const Organization = lazy(() => import('./admin/Components/Configuration/Organization/Organization'));
const Company = lazy(() => import('./admin/Components/Configuration/Company/Company'));
const Branch = lazy(() => import('./admin/Components/Configuration/Branch/Branch'));
const Currency = lazy(() => import('./admin/Components/Configuration/Currency/Currency'));
const Country = lazy(() => import('./admin/Components/Configuration/Country/Country'));

const SupplierType = lazy(() => import('./admin/Components/Configuration/SupplierType/SupplierTypes'));

const CheapestFlight = lazy(() => import('./admin/Components/PromotionalActivities/CheapestFlight/CheapestFlight'));

// reports

const VoidReport = lazy(() => import('./admin/Components/Reports/Void/VoidReport'));
const AirTicketingReport = lazy(() => import('./admin/Components/Reports/AirTicketing/AirTicketingReport'));
const RouteWiseReport = lazy(() => import('./admin/Components/Reports/RouteWise/RouteWiseReport'));

//TOUR PAGES

const Package = lazy(() => import('./tour/pages/package/Package'));
const ChildPolicy = lazy(() => import('./tour/pages/ChildPolicy'));
const GeneralPolicy = lazy(() => import('../src/tour/components/general-policy/GeneralPolicy'));
const PackageCategory = lazy(() => import('./tour/pages/PackageCategory'));
const PackageTagSetup = lazy(() => import('./tour/pages/PackageTagSetup'));
const RefundPolicySetup = lazy(() => import('./tour/pages/RefundPolicySetup'));
const PackageInquiry = lazy(() => import('./tour/pages/PackageInquiry'));
const Location = lazy(() => import('./tour/pages/Location'));
const InquiryResponse = lazy(() => import('./tour/pages/InquiryResponse'));
const GenericInquirySetup = lazy(() => import('./tour/pages/GenericInquiriesSetup'));
>>>>>>> main

const MainApp = () => {
  // const { user_loading } = useUser();

  const router = createBrowserRouter([
    {
      path: '/',
      element: <AppOutlets />,
      children: [
        //auth
        {
          path: 'login',
          element: <AuthOutlets />,
          children: [
            {
              path: '',
<<<<<<< HEAD
              element: <Login />
            }
          ]
=======
              element: <Login />,
            },
          ],
>>>>>>> main
        },

        //change default password
        {
          path: 'change-default-password',
          element: <RequiredPassOutlets />,
          children: [
            //change default password
            {
              path: '',
<<<<<<< HEAD
              element: <ChangeDefaultPassword />
            }
          ]
=======
              element: <ChangeDefaultPassword />,
            },
          ],
>>>>>>> main
        },

        // main layout
        {
          path: '',
          element: <MainOutlets />,
          children: [
            {
              path: '',
<<<<<<< HEAD
              element: <HomePage />
            },
            {
              path: 'change-password',
              element: <ChangePassword />
            },
            {
              path: 'overview',
              element: <Overview />
            },
            {
              path: 'roles',
              element: <Roles />
            },
            {
              path: 'module',
              element: <Modules />
            },
            {
              path: 'service',
              element: <Services />
            },
            {
              path: 'users',
              element: <Users />
            },
            {
              path: 'role-wise-menu',
              element: <RoleWiseMenu />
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
              path: 'refund-policy',
              element: <RefundPolicySetup />
            },
            {
              path: 'general-inquiry',
              element: <GenericInquirySetup />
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
              path: 'menu',
              element: <Menus />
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
=======
              element: <HomePage />,
            },
            {
              path: 'change-password',
              element: <ChangePassword />,
            },
            {
              path: 'overview',
              element: <Overview />,
            },
            {
              path: 'roles',
              element: <Roles />,
            },
            {
              path: 'module',
              element: <Modules />,
            },
            {
              path: 'service',
              element: <Services />,
            },
            {
              path: 'users',
              element: <Users />,
            },
            {
              path: 'role-wise-menu',
              element: <RoleWiseMenu />,
            },
            {
              path: 'organization',
              element: <Organization />,
            },
            {
              path: 'company',
              element: <Company />,
            },
            {
              path: 'refund-policy',
              element: <RefundPolicySetup />,
            },
            {
              path: 'general-inquiry',
              element: <GenericInquirySetup />,
            },
            {
              path: 'branch',
              element: <Branch />,
            },
            {
              path: 'airlines',
              element: <Airlines />,
            },
            {
              path: 'supplier',
              element: <Supplier />,
            },
            {
              path: 'supplier-type',
              element: <SupplierType />,
            },
            {
              path: 'default-supplier-commission',
              element: <SupplierCommission />,
            },
            {
              path: 'dynamic-supplier-commission',
              element: <DynamicSupplierCommision />,
            },
            {
              path: 'default-markup',
              element: <DefaultMarkup />,
            },
            {
              path: 'dynamic-markup',
              element: <DynamicMarkup />,
            },
            {
              path: 'payment-method',
              element: <PaymentMethod />,
            },
            {
              path: 'payment-method-card-information',
              element: <PaymentMethodCardInformation />,
            },
            {
              path: 'campaign',
              element: <Campaign />,
            },
            {
              path: 'coupon',
              element: <Coupon />,
            },
            {
              path: 'top-airlines',
              element: <TopAirlines />,
            },
            {
              path: 'currency',
              element: <Currency />,
            },
            {
              path: 'country',
              element: <Country />,
            },
            {
              path: 'currency-conversion',
              element: <CurrencyConversion />,
            },
            {
              path: 'menu',
              element: <Menus />,
            },
            {
              path: 'banner',
              element: <Banner />,
            },
            {
              path: 'special-coupon',
              element: <SpecialCoupon />,
            },
            {
              path: 'booking-restrictions',
              element: <BookingRestrictions />,
            },
            {
              path: 'push-notification',
              element: <Notifications />,
            },
            {
              path: 'notification-setup',
              element: <NotificationSetup />,
            },
            {
              path: 'charge-management',
              element: <ChargeManagement />,
            },
            {
              path: 'email-template',
              element: <EmailTemplate />,
            },
            {
              path: 'sms-template',
              element: <SMSTemplate />,
>>>>>>> main
            },

            {
              path: 'all-tickets',
<<<<<<< HEAD
              element: <AllTicketsTable />
            },
            {
              path: 'invoice-registry/:bookingId',
              element: <InvoiceRegistry />
            },
            {
              path: 'invoice-registry/:bookingId/split-ticket',
              element: <SplitTicket />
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
              path: 'failed-bookings',
              element: <FailedBooking />
            },
            {
              path: 'expired-bookings',
              element: <ExpiredBookings />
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
              path: 'sales-flight',
              element: <SalesFlight />
            },
            {
              path: 'flown-ticket-pnr',
              element: <FlownTicketPnr />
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
              path: 'route-wise-report',
              element: <RouteWiseReport />
            },
            {
              path: 'supplier-wise-report',
              element: <SupplierWiseReport />
            },
            {
              path: 'booking-ratio-report',
              element: <BookingRatioReport />
            },
            {
              path: 'purchase-report',
              element: <PurchaseReport />
            },
            {
              path: 'refund-report-customer',
              element: <RefundReportCustomer />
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
=======
              element: <AllTicketsTable />,
            },
            {
              path: 'invoice-registry/:bookingId',
              element: <InvoiceRegistry />,
            },
            {
              path: 'invoice-registry/:bookingId/split-ticket',
              element: <SplitTicket />,
            },
            {
              path: 'auto-issued-tickets',
              element: <AutoIssuedTickets />,
            },
            {
              path: 'auto-issued-tickets',
              element: <AutoIssuedTickets />,
            },
            {
              path: 'cancelled-tickets',
              element: <CancelledTickets />,
            },
            {
              path: 'reissued-tickets',
              element: <ReIssuedTickets />,
            },
            {
              path: 'invalid-tickets',
              element: <InvalidTickets />,
            },
            {
              path: 'refunded-tickets',
              element: <RefundedTickets />,
            },
            {
              path: 'void-tickets',
              element: <VoidTickets />,
            },
            {
              path: 'cancelled-bookings',
              element: <CancelledBookings />,
            },
            {
              path: 'failed-auto-tickets',
              element: <FailedAutoTickets />,
            },
            {
              path: 'refund-requests',
              element: <RefundRequests />,
            },
            {
              path: 'reissue-requests',
              element: <ReissueRequests />,
            },
            {
              path: 'failed-payments',
              element: <FailedPayments />,
            },
            {
              path: 'failed-bookings',
              element: <FailedBooking />,
            },
            {
              path: 'expired-bookings',
              element: <ExpiredBookings />,
            },
            {
              path: 'cheapest-flight',
              element: <CheapestFlight />,
            },
            {
              path: 'void-report',
              element: <VoidReport />,
            },
            {
              path: 'sales-flight',
              element: <SalesFlight />,
            },
            {
              path: 'flown-ticket-pnr',
              element: <FlownTicketPnr />,
            },
            {
              path: 'reissue-report',
              element: <ReissueReport />,
            },
            {
              path: 'refund-report',
              element: <RefundReport />,
            },
            {
              path: 'air-ticketing',
              element: <AirTicketingReport />,
            },
            {
              path: 'route-wise-report',
              element: <RouteWiseReport />,
            },
            {
              path: 'supplier-wise-report',
              element: <SupplierWiseReport />,
            },
            {
              path: 'booking-ratio-report',
              element: <BookingRatioReport />,
            },
            {
              path: 'purchase-report',
              element: <PurchaseReport />,
            },
            {
              path: 'refund-report-customer',
              element: <RefundReportCustomer />,
            },
            {
              path: 'ticket-moderation',
              element: <TicketModeration />,
            },
            {
              path: 'pending-manual-ticket',
              element: <PendingManualTicket />,
            },
            {
              path: 'pending-manual-refund',
              element: <PendingManualRefund />,
>>>>>>> main
            },

            // tour package

            {
              path: 'package',
<<<<<<< HEAD
              element: <Package />
            },
            {
              path: 'child-policy',
              element: <ChildPolicy />
=======
              element: <Package />,
            },
            {
              path: 'child-policy',
              element: <ChildPolicy />,
>>>>>>> main
            },
            {
<<<<<<< HEAD
              path: 'general-policy',
              element: <GeneralPolicy />
=======
              path: 'tour-dashboard',
              element: <TourDashboard />,
            },
            {
              path: 'booked-package',
              element: <BookedPackage />,
            },
            {
              path: 'general-policy',
              element: <GeneralPolicy />,
>>>>>>> main
            },

            {
              path: 'location',
<<<<<<< HEAD
              element: <Location />
            },
            {
              path: 'package-tag',
              element: <PackageTagSetup />
=======
              element: <Location />,
            },
            {
              path: 'package-tag',
              element: <PackageTagSetup />,
>>>>>>> main
            },

            {
              path: 'package-category',
<<<<<<< HEAD
              element: <PackageCategory />
            },
            {
              path: 'inquiry-setup',
              element: <InquiryResponse />
            },

            {
              path: 'package-booking',
              element: <PackageBooking />
=======
              element: <PackageCategory />,
            },
            {
              path: 'package-inquiry',
              element: <PackageInquiry />,
            },
            {
              path: 'inquiry-setup',
              element: <InquiryResponse />,
>>>>>>> main
            },
            {
              path: 'package-list',
              element: <PackageList />,
            },

            // not found page
            {
              path: '*',
<<<<<<< HEAD
              element: <ErrorComponent />
            }
          ]
        }
=======
              element: <ErrorComponent />,
            },
          ],
        },
>>>>>>> main
      ],
      errorElement: onProduction && <Error404 />
    }
  ])

  return <RouterProvider router={router} />
}

export default MainApp
