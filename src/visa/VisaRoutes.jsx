import { lazy } from '@loadable/component';
import { Fragment } from 'react';
const VisaTypeSetup = lazy(() => import('./pages/VisaTypeSetup'));
const VisaTypeList = lazy(() => import('./pages/VisaTypeList'));
const VisaCountrySetup = lazy(() => import('./pages/VisaCountrySetup'));
const VisaCountryList = lazy(() => import('./pages/VisaCountryList'));
const VisaDashboard = lazy(() => import('./pages/VisaDashboard'));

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
  }
];

export default VisaRoutes;
