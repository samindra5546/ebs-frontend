import { lazy } from '@loadable/component';
import { Fragment } from 'react';

const TravellerStatus = lazy(() => import('./pages/TravellerStatus'));

const VisaRoutes = [
  {
    path: '',
    element: <Fragment/>
  },
  {
    path: 'traveller-status',
    element: <TravellerStatus/>
  }
  
];

export default VisaRoutes;
