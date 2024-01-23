import { lazy } from '@loadable/component';

import LocationSetup from './components/Location/LocationSetup';
const LocationList = lazy(() => import('./components/Location/HotelLocationList'));
const HotelPropertiesSetup = lazy(() => import('./pages/HotelPropertiesSetup'));
const ChildPolicy = lazy(() => import('./pages/ChildPolicy'));
const ChildPolicyList = lazy(() => import('./pages/ChildPolicyList'));
const RefundPolicy = lazy(() => import('./pages/RefundPolicy'));
const RefundPolicyList = lazy(() => import('./pages/RefundPolicyList'));

const HotelRoutes = [
  {
    path: 'hotel',
    element: <></>
  },
  {
    path: '/hotel-location-list',
    element: <LocationList />
  },
  {
    path: '/hotel-location',
    element: <LocationSetup />
  },
  {
    path: '/hotel-properties',
    element: <HotelPropertiesSetup />
	},
	{
    path: 'hotel-child-policy',
    element: <ChildPolicy/>
  },
  {
    path: 'hotel-child-policy-list',
    element: <ChildPolicyList/>
  },
  {
    path: 'hotel-refund-policy',
    element: <RefundPolicy/>
  },
  {
    path: 'hotel-refund-policy-list',
    element: <RefundPolicyList/>
  }
];

export default HotelRoutes;

