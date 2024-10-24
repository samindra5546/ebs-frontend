import { lazy } from '@loadable/component';
import CouponReport from './pages/CouponReport';
import EMIReport from './pages/EMIReport';

const HotelCouponSetupPage = lazy(() => import('./pages/HotelCouponSetup'));
const HotelCouponListPage = lazy(() => import('./pages/HotelCouponListPage'));
const DestinationListPage = lazy(() => import('./pages/DestinationListPage'));
const DestinationSetupPage = lazy(() => import('./pages/DestinationSetupPage'));

const TagSetupPage = lazy(() => import('./pages/TagSetupPage'));
const TagListPage = lazy(() => import('./pages/TagListPage'));

const HotelPropertiesSetup = lazy(() => import('./pages/HotelPropertiesSetup'));

const ChildPolicy = lazy(() => import('./pages/ChildPolicy'));
const ChildPolicyList = lazy(() => import('./pages/ChildPolicyList'));

const RefundPolicy = lazy(() => import('./pages/RefundPolicy'));
const RefundPolicyList = lazy(() => import('./pages/RefundPolicyList'));

const PropertyTypeSetup = lazy(() => import('./pages/PropertyTypeSetup'));
const PropertyTypeList = lazy(() => import('./pages/PropertyTypeList'));

const RoomTypeSetup = lazy(() => import('./pages/RoomTypeSetup'));
const RoomTypeList = lazy(() => import('./pages/RoomTypeList'));

const ImageCategorySetup = lazy(() => import('./pages/ImageCategorySetup'));
const ImageCategoryList = lazy(() => import('./pages/ImageCategoryList'));

const BedTypeSetup = lazy(() => import('./pages/BedTypeSetup'));
const BedTypeList = lazy(() => import('./pages/BedTypeList'));

const FacilityType = lazy(() => import('./pages/FacilityType'));
const FacilityTypeList = lazy(
  () => import('./components/FacilityType/FacilityTypeList')
);

const PropertyRating = lazy(() => import('./pages/PropertyRating'));

const RoomViewListPage = lazy(() => import('./pages/RoomViewListPage'));
const RoomViewSetupPage = lazy(() => import('./pages/RoomViewSetupPage'));

const ServiceWiseSupplierListPage = lazy(
  () => import('./pages/ServiceWiseSupplierListPage')
);
const ServiceWiseSupplierSetupPage = lazy(
  () => import('./pages/ServiceWiseSupplierSetupPage')
);

const HotelRoutes = [
  // {
  //   path: '/hotel-destination-list',
  //   element: <DestinationListPage />
  // },
  // {
  //   path: '/hotel-destination',
  //   element: <DestinationSetupPage />
  // },
  // {
  //   path: '/hotel-properties',
  //   element: <HotelPropertiesSetup />
  // },
  // {
  //   path: '/property-type',
  //   element: <PropertyTypeSetup />
  // },
  // {
  //   path: '/property-type-list',
  //   element: <PropertyTypeList />
  // },
  // {
  //   path: '/room-type',
  //   element: <RoomTypeSetup />
  // },
  // {
  //   path: '/room-type-list',
  //   element: <RoomTypeList />
  // },
  // {
  //   path: '/image-category',
  //   element: <ImageCategorySetup />
  // },
  // {
  //   path: '/image-category-list',
  //   element: <ImageCategoryList />
  // },
  // {
  //   path: '/bed-type',
  //   element: <BedTypeSetup />
  // },
  // {
  //   path: '/bed-type-list',
  //   element: <BedTypeList />
  // },
  // {
  //   path: '/hotel-tag-setup',
  //   element: <TagSetupPage />
  // },
  // {
  //   path: '/hotel-tag-list',
  //   element: <TagListPage />
  // },
  // {
  //   path: '/hotel-child-policy',
  //   element: <ChildPolicy />
  // },
  // {
  //   path: '/hotel-child-policy-list',
  //   element: <ChildPolicyList />
  // },
  // {
  //   path: '/hotel-refund-policy',
  //   element: <RefundPolicy />
  // },
  // {
  //   path: '/hotel-refund-policy-list',
  //   element: <RefundPolicyList />
  // },
  // {
  //   path: '/hotel-property-rating',
  //   element: <PropertyRating />
  // },
  // {
  //   path: '/hotel-facility-type',
  //   element: <FacilityType />
  // },
  // {
  //   path: '/hotel-facility-type-list',
  //   element: <FacilityTypeList />
  // },
  // {
  //   path: '/hotel-room-view-list',
  //   element: <RoomViewListPage />
  // },
  // {
  //   path: '/room-view-setup',
  //   element: <RoomViewSetupPage />
  // },
  // {
  //   path: '/hotel-service-wise-supplier-list',
  //   element: <ServiceWiseSupplierListPage />
  // },
  // {
  //   path: '/service-wise-supplier-setup',
  //   element: <ServiceWiseSupplierSetupPage />
  // },
  {
    path: 'hotel-coupon',
    element: <HotelCouponListPage />
  },
  {
    path: 'hotel-coupon/create',
    element: <HotelCouponSetupPage />
  },
  {
    path: 'hotel-coupon-report',
    element: <CouponReport />
  },
  {
    path: 'hotel-emi-report',
    element: <EMIReport />
  }
];

export default HotelRoutes;
