import { lazy } from '@loadable/component';

const VisaInquiry = lazy(() => import('./pages/VisaInquiry'));
const VisaBookingSetup = lazy(() => import('./pages/booking/setup'));
const VisaBookingList = lazy(() => import('./pages/booking/list'));

const VisaRoutes = [
	{
		path: 'visa-inquiry',
		element: <VisaInquiry/>
	},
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

