import { lazy } from '@loadable/component';
import LocationSetup from './components/Location/LocationSetup';
import FacilityType from './pages/FacilityType';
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
    path: '/hotel-facility-type',
    element: <FacilityType />
  }
];

export default HotelRoutes;
