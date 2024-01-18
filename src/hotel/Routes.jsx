import { lazy } from '@loadable/component';
import LocationSetup from './components/Location/LocationSetup';
const FacilityType = lazy(() => import('./pages/FacilityType'));
const FacilityTypeList = lazy(() =>
  import('./components/FacilityType/FacilityTypeList')
);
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
  },
  {
    path: '/hotel-facility-type-list',
    element: <FacilityTypeList />
  }
];

export default HotelRoutes;
