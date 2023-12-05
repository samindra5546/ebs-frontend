import { lazy } from '@loadable/component';

const VisaBookingSetup = lazy(() => import('./pages/booking/setup'));
const VisaBookingList = lazy(() => import('./pages/booking/list'));

const VisaInquiryPage = lazy(() => import('../visa/pages/VisaInquiryPage'));

const VisaRoutes = [
  {
    path: 'booking',
    element: <VisaBookingSetup />
  },
  {
    path: 'booking-list',
    element: <VisaBookingList />
  },
  {
    path: 'visa-inquiry',
    element: <VisaInquiryPage />
  }
];

export default VisaRoutes;

