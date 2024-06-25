import { lazy } from '@loadable/component';

/**
Always convert imports to lazy imports
**/
//#region Components Lazy Imports

// -- Admin
const GreetingsAssignee = lazy(() => import('./pages/GreetingsAssignee'));
const GreetingsAirportMapping = lazy(
  () => import('./pages/GreetingsAirportMapping')
);
const GreetingsAirportAssigneeMapping = lazy(
  () => import('./pages/GreetingsAirportAssigneeMapping')
);

// -- Reservation
const GreetingsInquiryList = lazy(() => import('./pages/GreetingsInquiryList'));
const GreetingsInquiryRequestResponse = lazy(
  () => import('./pages/GreetingsInquiryRequestResponse')
);
const GreetingsInquiryRegistration = lazy(
  () => import('./pages/GreetingsInquiryRegistration')
);
const GreetingsBookings = lazy(() => import('./pages/GreetingsBookings'));
const GreetingsBookingSetup = lazy(
  () => import('./pages/GreetingsBookingSetup')
);

//#endregion

const GreetingsRoutes = [
  {
    path: 'greetings-assignee',
    element: <GreetingsAssignee />
  },
  {
    path: 'greetings-airport',
    element: <GreetingsAirportMapping />
  },
  {
    path: 'greetings-inquiry-list',
    element: <GreetingsInquiryList />
  },
  {
    path: 'greetings-inquiry-request-response/:inquiryId',
    element: <GreetingsInquiryRequestResponse />
  },
  {
    path: 'greetings-inquiry-request-response',
    element: <GreetingsInquiryRequestResponse />
  },
  {
    path: 'greetings-inquiry-registration',
    element: <GreetingsInquiryRegistration />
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
  },
  {
    path: 'greetings-airport-assignee-map',
    element: <GreetingsAirportAssigneeMapping />
  }
];

export default GreetingsRoutes;
