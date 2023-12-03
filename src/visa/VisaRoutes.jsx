import { lazy } from '@loadable/component';
import { Fragment } from 'react';
import InquiryResponseVisa from './pages/InquiryResponseVisa';
import VisaServiceList from './components/visa-service-creation-setup/VisaServiceList';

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
  },
  {
    path: 'visa-service/list',
    element: <VisaServiceList />
  }
];

export default VisaRoutes;
