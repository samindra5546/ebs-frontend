import { lazy } from '@loadable/component';
import { Fragment } from 'react';
import { VisaBookingSetup, VisaBookingList } from './pages/index';

const VisaRoutes = [
  {
    path: 'booking',
    element: <VisaBookingSetup />
  },
  {
    path: 'booking-list',
    element: <VisaBookingList />
  }
];

export default VisaRoutes;

