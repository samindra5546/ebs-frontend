import { lazy } from '@loadable/component';
const LocationSetup = lazy(() => import('./components/Location/LocationSetup'));
const LocationList = lazy(
  () => import('./components/Location/HotelLocationList')
);
const HotelPropertiesSetup = lazy(() => import('./pages/HotelPropertiesSetup'));
const TagSetupPage = lazy(() => import('./pages/TagSetupPage'));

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
    path: '/hotel-tag-setup',
    element: <TagSetupPage />
  }
];

export default HotelRoutes;
