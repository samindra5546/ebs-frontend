import { lazy } from '@loadable/component';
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

const VisaRoutes = [
  {
    path: '',
    element: <Fragment />
  },
  {
    path: 'visa-type-setup',
    element: <VisaTypeSetup />
  },
  {
    path: 'visa-type/list',
    element: <VisaTypeList />
  },
  {
    path: 'visa-country-setup',
    element: <VisaCountrySetup />
  },
  {
    path: 'visa-country/list',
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
  },
  {
    path: 'service-wise-supplier',
    element: <VisaSupplier />
  }
];

export default VisaRoutes;
