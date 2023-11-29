import { lazy } from '@loadable/component';
import { Fragment } from 'react';

const VisaServiceCreation = lazy(() => import('./pages/visa-service-creation'));

const VisaRoutes = [
  {
    path: 'visa-service/create',
    element: <VisaServiceCreation />
  }
];

export default VisaRoutes;
