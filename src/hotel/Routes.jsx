import { lazy } from '@loadable/component';
const PropertyRating = lazy(() => import('./pages/PropertyRating'));
import LocationSetup from './components/Location/LocationSetup';
const LocationList = lazy(() =>
  import('./components/Location/HotelLocationList')
);
const HotelPropertiesSetup = lazy(() => import('./pages/HotelPropertiesSetup'));

const HotelRoutes = [
  {
    path: 'hotel',
    element: <></>
  },
  {
    path: '/hotel-property-rating',
    element: <PropertyRating />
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
  }
];

export default HotelRoutes;
