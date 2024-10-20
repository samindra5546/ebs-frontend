import { lazy } from '@loadable/component';

const HotelCouponSetupPage = lazy(() => import('./pages/HotelCouponSetup'));
const HotelCouponListPage = lazy(() => import('./pages/HotelCouponListPage'));

const CouponReport = lazy(() => import('./pages/CouponReport'));

const EMIReport = lazy(() => import('./pages/EMIReport'));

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
    path: 'hotel-coupon-report',
    element: <CouponReport />
  },
  {
    path: 'hotel-emi-report',
    element: <EMIReport />
  }
];

export default HotelRoutes;

