import { lazy } from '@loadable/component';
const LocationPage = lazy(() => import('./pages/LocationPage'));
const LocationSetup = lazy(() => import('./components/Location/LocationSetup'));
const TagSetup = lazy(() => import('./components/HotelTag/TagSetup'));
const TagPage = lazy(() => import('./pages/TagPage'));
const HotelPropertiesSetup = lazy(() => import('./pages/HotelPropertiesSetup'));
const ChildPolicy = lazy(() => import('./pages/ChildPolicy'));
const ChildPolicyList = lazy(() => import('./pages/ChildPolicyList'));

const HotelRoutes = [
  {
    path: 'hotel',
    element: <></>
  },
  {
    path: '/hotel-location-list',
    element: <LocationPage />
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
    path: '/hotel-tag-setup',
    element: <TagSetup />
  },
  {
    path: '/hotel-tag-list',
    element: <TagPage />
  },
  {
    path: 'hotel-child-policy',
    element: <ChildPolicy />
  },
  {
    path: 'hotel-child-policy-list',
    element: <ChildPolicyList />
  }
];

export default HotelRoutes;
