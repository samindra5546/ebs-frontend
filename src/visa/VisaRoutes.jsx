import { lazy } from '@loadable/component';
import { Fragment } from 'react';
import InquiryResponseVisa from './pages/InquiryResponseVisa';
import VisaServiceList from './components/visa-service-creation-setup/VisaServiceList';
import VisaReport from './pages/VisaReport';
const VisaBookingSetup = lazy(() => import('./pages/booking/setup'));
const VisaBookingList = lazy(() => import('./pages/booking/list'));
import VisaSupplier from "./pages/VisaSupplier";

const VisaServiceCreation = lazy(() => import('./pages/visa-service-creation'));

const VisaRoutes = [
  {
    path: '',
    element: <Fragment />
  },
  {
    path: 'inquiry-response-visa',
    element: <InquiryResponseVisa />
  },
  {
    path: 'country-visa-service',
    element: <VisaServiceCreation />
  },
  {
    path: 'visa-service/list',
    element: <VisaServiceList />
  },
  {
    path: 'visa-report',
    element: <VisaReport />
  },
  {
    path: 'booking',
    element: <VisaBookingSetup />
  },
  {
    path: 'booking-list',
    element: <VisaBookingList />
  },{
    path: 'service-wise-supplier',
    element: <VisaSupplier />,
  }
  
];

export default VisaRoutes;
