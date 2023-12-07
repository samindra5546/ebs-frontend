import { lazy } from '@loadable/component';
import GreetingsBookingSetup from './pages/GreetingsBookingSetup';

/**
Always convert imports to lazy imports
**/
//#region Components Lazy Imports

// -- Admin
const GreetingsAssignee = lazy(() => import('./pages/GreetingsAssignee'));

// -- Reservation
const GreetingsInquiryList = lazy(() => import('./pages/GreetingsInquiryList'));
const GreetingsInquiryRequestResponse = lazy(
  () => import('./pages/GreetingsInquiryRequestResponse')
);
const GreetingsInquiryRegistration = lazy(
  () => import('./pages/GreetingsInquiryRegistration')
);
const GreetingsBookings = lazy(() => import('./pages/GreetingsBookings'));
const GreetingsBookingInvoices = lazy(
  () => import('./pages/GreetingsBookingInvoices')
);

//#endregion

const GreetingsRoutes = [
  {
    path: 'greetings-assignee',
    element: <GreetingsAssignee />
  },
  {
    path: 'greetings-inquiry-list',
    element: <GreetingsInquiryList />
  },
  {
    path: 'greetings-inquiry-list/response/:inquiryId',
    element: <GreetingsInquiryRequestResponse />
  },
  {
    path: 'greetings-inquiry-registration',
    element: <GreetingsInquiryRegistration />
  },
  {
    path: 'greetings-bookings/invoices/:bookingId',
    element: <GreetingsBookingInvoices />
  },
  {
    path: 'greetings-booking-list',
    element: <GreetingsBookings />
  },
  {
    path: 'greetings-booking-setup',
    element: <GreetingsBookingSetup />
  },
  {
    path: 'greetings-booking-setup/:bookingId',
    element: <GreetingsBookingSetup />
  }
];

export default GreetingsRoutes;
