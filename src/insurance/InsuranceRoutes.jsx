import { lazy } from '@loadable/component';
import InsuranceBookingSetup from './pages/InsuranceBookingSetup';

/**
Always convert imports to lazy imports
**/
//#region Components Lazy Imports

// -- Admin
const InsuranceSupplier = lazy(() => import('./pages/InsuranceSupplier'));

// -- Reservation
const InsuranceInquiryList = lazy(() => import('./pages/InsuranceInquiryList'));
const InsuranceInquiryRequestResponse = lazy(
  () => import('./pages/InsuranceInquiryRequestResponse')
);
const InsuranceInquiryCreation = lazy(
  () => import('./pages/InsuranceInquiryCreation')
);
const InsuranceBookings = lazy(() => import('./pages/InsuranceBookings'));
// const InsuranceBookingInvoices = lazy(
//   () => import('./pages/InsuranceBookingInvoices')
// );

//#endregion

const InsuranceRoutes = [
  {
    path: 'insurance-supplier',
    element: <InsuranceSupplier />
  },
  {
    path: 'insurance-inquiry-list',
    element: <InsuranceInquiryList />
  },
  {
    path: 'insurance-inquiry-list/response/:inquiryId',
    element: <InsuranceInquiryRequestResponse />
  },
  {
    path: 'insurance-inquiry-creation',
    element: <InsuranceInquiryCreation />
  },
  // {
  //   path: 'insurance-bookings/invoices/:bookingId',
  //   element: <InsuranceBookingInvoices />
  // },
  {
    path: 'insurance-bookings',
    element: <InsuranceBookings />
  },
  {
    path: 'insurance-booking-setup',
    element: <InsuranceBookingSetup />
  },
  {
    path: 'insurance-booking-setup/:bookingId',
    element: <InsuranceBookingSetup />
  }
];

export default InsuranceRoutes;
