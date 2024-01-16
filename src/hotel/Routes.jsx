import { lazy } from '@loadable/component';
import PropertyRating from './pages/PropertyRating';

const HotelRoutes = [
  {
    path: 'hotel',
    element: <></>
  },
  {
    path: 'property-rating',
    element: <PropertyRating />
  }
];

export default HotelRoutes;
