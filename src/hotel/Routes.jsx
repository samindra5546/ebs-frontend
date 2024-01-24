import { lazy } from '@loadable/component';
const LocationPage = lazy(() => import('./pages/LocationListPage'));
const LocationSetupPage = lazy(() => import('./pages/LocationSetupPage'));
const TagSetupPage = lazy(() => import('./pages/TagSetupPage'));
const TagListPage = lazy(() => import('./pages/TagListPage'));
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
    element: <LocationSetupPage />
  },
  {
    path: '/hotel-properties',
    element: <HotelPropertiesSetup />
  },
  {
    path: '/hotel-tag-setup',
    element: <TagSetupPage />
  },
  {
    path: '/hotel-tag-list',
    element: <TagListPage />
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
