import { lazy } from '@loadable/component';
import { Fragment } from 'react';

const VisaInquiry = lazy(() => import('./pages/VisaInquiry'));

const VisaRoutes = [
  {
    path: '',
    element: <Fragment/>
  },
  {
    path: 'visa-inquiry',
    element: <VisaInquiry/>
  }
];

export default VisaRoutes;
