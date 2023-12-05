import { lazy } from '@loadable/component';
import { Fragment } from 'react';
import VisaCountryList from './pages/VisaCountryList';
const VisaTypeSetup = lazy(() => import('./pages/VisaTypeSetup'));
const VisaTypeList = lazy(() => import('./pages/VisaTypeList'));
const VisaCountrySetup = lazy(() => import('./pages/VisaCountrySetup'));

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
  }
];

export default VisaRoutes;
