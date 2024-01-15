import { lazy } from '@loadable/component';
import LocationSetup from './components/Location/LocationSetup';
import RoomViewList from './components/RoomView/RoomViewlist';
const LocationList = lazy(
  () => import('./components/Location/HotelLocationList')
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
    path: '/hotel-room-view-list',
    element: <RoomViewList />
  }
];

export default HotelRoutes;
