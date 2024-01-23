import { lazy } from '@loadable/component';

const LocationPage = lazy(() => import('./pages/LocationPage'));
const TagSetup = lazy(() => import('./components/HotelTag/TagSetup'));
const TagPage = lazy(() => import('./pages/TagPage'));
const HotelPropertiesSetup = lazy(() => import('./pages/HotelPropertiesSetup'));
const ChildPolicy = lazy(() => import('./pages/ChildPolicy'));
const ChildPolicyList = lazy(() => import('./pages/ChildPolicyList'));

const PropertyTypeSetup = lazy(() => import('./pages/PropertyTypeSetup'));
const PropertyTypeList = lazy(() => import('./pages/PropertyTypeList'));

const RoomTypeSetup = lazy(() => import('./pages/RoomTypeSetup'));
const RoomTypeList = lazy(() => import('./pages/RoomTypeList'));

const ImageCategorySetup = lazy(() => import('./pages/ImageCategorySetup'));
const ImageCategoryList = lazy(() => import('./pages/ImageCategoryList'));

const BedTypeSetup = lazy(() => import('./pages/BedTypeSetup'));
const BedTypeList = lazy(() => import('./pages/BedTypeList'));
const FacilityType = lazy(() => import('./pages/FacilityType'));
const FacilityTypeList = lazy(() =>
  import('./components/FacilityType/FacilityTypeList')
);

const HotelRoutes = [
  {
    path: 'hotel',
    element: <></>
  },
  {
    path: '/hotel-location-list',
    element: <LocationPage />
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
  },
  {
    path: '/hotel-tag-setup',
    element: <TagSetup />
  },
  {
    path: '/hotel-tag-list',
    element: <TagPage />
  },
  {
    path: 'hotel-child-policy',
    element: <ChildPolicy />
  },
  {
    path: 'hotel-child-policy-list',
    element: <ChildPolicyList />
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
