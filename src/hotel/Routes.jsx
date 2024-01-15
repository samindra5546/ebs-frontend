import { lazy } from '@loadable/component';
import LocationSetup from './components/Location/LocationSetup';
const LocationList = lazy(
  () => import('./components/Location/HotelLocationList')
);
const HotelPropertiesSetup = lazy(() => import('./pages/HotelPropertiesSetup'));

const PropertyTypeSetup = lazy(() => import('./pages/PropertyTypeSetup'));
const PropertyTypeList = lazy(() => import('./pages/PropertyTypeList'));

const RoomTypeSetup = lazy(() => import('./pages/RoomTypeSetup'));
const RoomTypeList = lazy(() => import('./pages/RoomTypeList'));

const ImageCategorySetup = lazy(() => import('./pages/ImageCategorySetup'));
const ImageCategoryList = lazy(() => import('./pages/ImageCategoryList'));

const BedTypeSetup = lazy(() => import('./pages/BedTypeSetup'));
const BedTypeList = lazy(() => import('./pages/BedTypeList'));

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
    path: '/property-type',
    element: <PropertyTypeSetup />
  },
  {
    path: '/property-type-list',
    element: <PropertyTypeList />
  },
  {
    path: '/room-type',
    element: <RoomTypeSetup />
  },
  {
    path: '/room-type-list',
    element: <RoomTypeList />
  },
  {
    path: '/image-category',
    element: <ImageCategorySetup />
  },
  {
    path: '/image-category-list',
    element: <ImageCategoryList />
  },
  {
    path: '/bed-type',
    element: <BedTypeSetup />
  },
  {
    path: '/bed-type-list',
    element: <BedTypeList />
  }
];

export default HotelRoutes;
