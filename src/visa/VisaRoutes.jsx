import { lazy } from '@loadable/component';

const TravellerStatus = lazy(() => import('./pages/TravellerStatus'));
const VisaInquiry = lazy(() => import('./pages/VisaInquiry'));
import { Fragment } from 'react';
const VisaTypeSetup = lazy(() => import('./pages/VisaTypeSetup'));
const VisaTypeList = lazy(() => import('./pages/VisaTypeList'));
const VisaCountrySetup = lazy(() => import('./pages/VisaCountrySetup'));
const VisaCountryList = lazy(() => import('./pages/VisaCountryList'));
const VisaDashboard = lazy(() => import('./pages/VisaDashboard'));
import InquiryResponseVisa from './pages/InquiryResponseVisa';
import VisaServiceList from './components/visa-service-creation-setup/VisaServiceList';
import VisaReport from './pages/VisaReport';
const VisaBookingSetup = lazy(() => import('./pages/booking/setup'));
const VisaBookingList = lazy(() => import('./pages/booking/list'));
import VisaSupplier from './pages/VisaSupplier';

const VisaServiceCreation = lazy(() => import('./pages/visa-service-creation'));

const VisaInquiryPage = lazy(() => import('../visa/pages/VisaInquiryPage'));
const VisaCountryDnd = lazy(() => import('./pages/VisaCountryDnd'));

const VisaRoutes = [
  {
    path: 'visa-inquiry',
    element: <VisaInquiry />
  },
  {
    path: 'traveller-status',
    element: <TravellerStatus />
  },
  {
    path: 'visa-type-setup',
    element: <VisaTypeSetup />
  },
  {
    path: 'visa-type-list',
    element: <VisaTypeList />
  },
  {
    path: 'visa-country-setup',
    element: <VisaCountrySetup />
  },
  {
    path: 'visa-country-list',
    element: <VisaCountryList />
  },
  {
    path: 'visa-dashboard',
    element: <VisaDashboard />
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
    path: 'visa-service-list',
    element: <VisaServiceList />
  },
  {
    path: 'visa-report',
    element: <VisaReport />
  },
  {
    path: 'visa-booking',
    element: <VisaBookingSetup />
  },
  {
    path: 'visa-booking-list',
    element: <VisaBookingList />
  },
  {
    path: 'service-wise-supplier',
    element: <VisaSupplier />
  },
  {
    path: 'visa-inquiry-list',
    element: <VisaInquiryPage />
  },
  {
    path: 'visa-country-dnd',
    element: <VisaCountryDnd />
  }
];

export default VisaRoutes;
