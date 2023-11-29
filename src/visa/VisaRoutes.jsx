import { lazy } from '@loadable/component';
import { Fragment } from 'react';

const VisaInquiryPage = lazy(() =>
    import('../visa/pages/VisaInquiryPage')
);


const VisaRoutes = [
  {
    path: '',
    element: <Fragment/>
  },
  {
    path:'visa-inquiry',
    element: <VisaInquiryPage/>
  }
  
];

export default VisaRoutes;
