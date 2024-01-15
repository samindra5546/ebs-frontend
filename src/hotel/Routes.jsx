import { lazy } from '@loadable/component';
const LocationSetup = lazy(() => import('./components/Location/LocationSetup'));
const LocationList = lazy(
  () => import('./components/Location/HotelLocationList')
);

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
  }
];

export default HotelRoutes;
