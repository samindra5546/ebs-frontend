import { lazy } from '@loadable/component';
const CouponReport = lazy(() => import('./pages/CouponReport'));
const EMIReport = lazy(() => import('./pages/EMIReport'));

const HotelCouponSetupPage = lazy(() => import('./pages/HotelCouponSetup'));
const HotelCouponListPage = lazy(() => import('./pages/HotelCouponListPage'));
const HotelSpecialCouponSetupPage = lazy(
  () => import('./pages/HotelSpecialCouponSetupPage')
);
const HotelSpecialCouponListPage = lazy(
  () => import('./pages/HotelSpecialCouponListPage')
);
const HfConfigurationListPage = lazy(
  () => import('../tour/pages/HfConfigurationListPage')
);
const HfConfigurationSetupPage = lazy(
  () => import('../tour/pages/HfConfigurationSetupPage')
);
const HfRateTypeListPage = lazy(
  () => import('../tour/pages/HfRateTypeListPage')
);
const HfRateTypeSetupPage = lazy(
  () => import('../tour/pages/HfRateTypeSetupPage')
);

const ReservationListPage = lazy(
  () => import('./pages/ReservationListPageExtranet')
);
const BookingReport = lazy(() => import('./pages/BookingReport'));

const HotelRoutes = [
  {
    path: 'hotel-coupon',
    element: <HotelCouponListPage />
  },
  {
    path: 'hotel-coupon/create',
    element: <HotelCouponSetupPage />
  },
  {
    path: 'hotel-special-coupon',
    element: <HotelSpecialCouponListPage />
  },
  {
    path: 'hotel-special-coupon/create',
    element: <HotelSpecialCouponSetupPage />
  },

  {
    path: 'hotel-coupon-report',
    element: <CouponReport />
  },
  {
    path: 'hotel-emi-report',
    element: <EMIReport />
  },
  {
    path: '/hotel-reservation-list',
    element: <ReservationListPage />
  },
  {
    path: '/hotel-booking-report',
    element: <BookingReport />
  }
];

export default HotelRoutes;
