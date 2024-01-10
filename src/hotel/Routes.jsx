import { lazy } from '@loadable/component';
const Location = lazy(() => import('./components/hotelLocation/LocationSetup'));

const HotelRoutes = [
  {
    path: 'hotel',
    element: <></>
  },
  {
    path: '/hotel-location',
    element: <Location />
  }
];

export default HotelRoutes;
