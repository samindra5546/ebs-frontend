import { lazy } from '@loadable/component';
import { Fragment } from 'react';
import InquiryResponseVisa from './pages/InquiryResponseVisa';


const VisaRoutes = [
  {
    path: '',
    element: <Fragment />
  },
  {
    path: 'inquiry-response-visa',
    element: <InquiryResponseVisa />
  }
];

export default VisaRoutes;
