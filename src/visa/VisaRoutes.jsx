import { lazy } from '@loadable/component';
import { Fragment } from 'react';
import VisaSupplier from "./pages/VisaSupplier";


const VisaRoutes = [
  {
    path: '',
    element: <Fragment/>
  },
  {
    path: 'service-wise-supplier',
    element: <VisaSupplier />,
  }
  
];

export default VisaRoutes;
