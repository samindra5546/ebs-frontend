import { lazy } from '@loadable/component';
import LocationSetup from './components/Location/LocationSetup';
const RoomViewList = lazy(() => import('./components/RoomView/RoomViewlist'));
const RoomViewSetup = lazy(() => import('./components/RoomView/RoomViewSetup'));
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
  },
  {
    path: '/room-view-setup',
    element: <RoomViewSetup />
  }
];

export default HotelRoutes;
