import { lazy } from '@loadable/component';
import { Fragment } from 'react';
import InquiryResponseVisa from './pages/InquiryResponseVisa';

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
    path: 'visa-service/create',
    element: <VisaServiceCreation />
  }
];

export default VisaRoutes;
