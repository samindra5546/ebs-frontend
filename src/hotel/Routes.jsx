import { lazy } from '@loadable/component';
const LocationSetup = lazy(() => import('./components/Location/LocationSetup'));
const LocationList = lazy(
  () => import('./components/Location/HotelLocationList')
);
const HotelPropertiesSetup = lazy(() => import('./pages/HotelPropertiesSetup'));
const TagSetup = lazy(() => import('./components/HotelTag/TagSetup'));
const TagPage = lazy(() => import('./pages/TagPage'));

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
    element: <TagSetup />
  },
  {
    path: '/hotel-tag-list',
    element: <TagPage />
  }
];

export default HotelRoutes;
