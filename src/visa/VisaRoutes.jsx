import { lazy } from '@loadable/component';
const VisaBookingSetup = lazy(() => import('./pages/booking/setup'));
const VisaBookingList = lazy(() => import('./pages/booking/list'));

const VisaRoutes = [
  {
    path: 'booking',
    element: <VisaBookingSetup />
  },
  {
    path: 'booking/list',
    element: <VisaBookingList />
  }
];

export default VisaRoutes;

