import { lazy } from '@loadable/component';
import GroupFareBookingSetup from './pages/GroupFareBookingSetup';

/**
Always convert imports to lazy imports
**/
//#region Components Lazy Imports

// -- Admin
const GroupFareSupplier = lazy(() => import('./pages/GroupFareSupplier'));

// -- Reservation
const GroupFareInquiryList = lazy(() => import('./pages/GroupFareInquiryList'));
const GroupFareInquiryRequestResponse = lazy(
  () => import('./pages/GroupFareInquiryRequestResponse')
);
const GroupFareInquiryCreation = lazy(
  () => import('./pages/GroupFareInquiryCreation')
);
const GroupFareBookings = lazy(() => import('./pages/GroupFareBookings'));
const GroupFareBookingInvoices = lazy(
  () => import('./pages/GroupFareBookings/GroupFareBookingInvoices')
);

//#endregion

const GroupFareRoutes = [
  {
    path: 'group-fare-supplier',
    element: <GroupFareSupplier />
  },
  {
    path: 'group-fare-inquiry-list',
    element: <GroupFareInquiryList />
  },
  {
    path: 'group-fare-inquiry-list/response/:inquiryId',
    element: <GroupFareInquiryRequestResponse />
  },
  {
    path: 'group-fare-inquiry-creation',
    element: <GroupFareInquiryCreation />
  },
  {
    path: 'group-fare-bookings/invoices/:bookingId',
    element: <GroupFareBookingInvoices />
  },
  {
    path: 'group-fare-bookings',
    element: <GroupFareBookings />
  },
  {
    path: 'group-fare-booking-setup',
    element: <GroupFareBookingSetup />
  },
  {
    path: 'group-fare-booking-setup/:bookingId',
    element: <GroupFareBookingSetup />
  }
];

export default GroupFareRoutes;
