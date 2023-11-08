import { lazy } from '@loadable/component';
import LocationListComponent from './components/location/LocationListComponent';
import LocationList from './pages/LocationList';
import PackageTagList from './pages/PackageTagList';
import PackageCategoryList from './pages/PackageCategoryList';
import ChildPolicyList from './pages/ChildPolicyList';
import RefundPolicyList from './pages/RefundPolicyList';
import BookingDetailsInvoice from '../admin/Components/BookingAndTicket/BookingDetails/BookingDetailsInvoice';
const TourPackageReport = lazy(() => import('./pages/Reports/TourPackageReport'));
const PackageList = lazy(() => import('./pages/PackageList'));
const AuthorizedOutlet = lazy(() => import('../outlets/AuthorizedOutlet')); //Outlets/MainOutlets
const BookedPackage = lazy(() => import('../tour/pages/BookedPackage'));
const TourDashboard = lazy(() => import('../tour/pages/TourDashboard'));
const TourPackageInquirySetup = lazy(() =>
  import('../tour/pages/TourPackageInquirySetup')
);
const Package = lazy(() => import('../tour/pages/Package'));
const ChildPolicy = lazy(() => import('../tour/pages/ChildPolicy'));
const GeneralPolicy = lazy(() =>
  import('../tour/components/general-policy/GeneralPolicy')
);
const PackageCategory = lazy(() => import('../tour/pages/PackageCategory'));
const PackageTagSetup = lazy(() => import('../tour/pages/PackageTagSetup'));
const RefundPolicySetup = lazy(() => import('../tour/pages/RefundPolicySetup'));
const PackageInquiry = lazy(() => import('../tour/pages/PackageInquiry'));
const Location = lazy(() => import('../tour/pages/Location'));
const InquiryResponse = lazy(() => import('../tour/pages/InquiryResponse'));
const GeneralInquirySetup = lazy(() =>
  import('../tour/pages/GeneralInquiriesSetup')
);
const PackageBooking = lazy(() =>
  import('../tour/components/package-booking/package-booking.component')
);
const MailSetup = lazy(() => import('./components/mail-setup/MailSetup'));

const TourRoutes = {
  path: '',
  element: <AuthorizedOutlet />,
  children: [
    {
      path: 'package',
      element: <Package />
    },
    {
      path: 'package/list',
      element: <PackageList />
    },
    {
      path: 'child-policy',
      element: <ChildPolicy />
    },
    {
      path: 'child-policy/list',
      element: <ChildPolicyList />
    },
    {
      path: 'tour-dashboard',
      element: <TourDashboard />
    },
    {
      path: 'booked-package',
      element: <BookedPackage />
    },
    {
      path: 'booking-package-invoice',
      element: <BookingDetailsInvoice />
    },
    {
      path: 'general-policy',
      element: <GeneralPolicy />
    },

    {
      path: 'location',
      element: <Location />
    },
    {
      path: 'location/list',
      element: <LocationList />
    },
    {
      path: 'package-tag',
      element: <PackageTagSetup />
    },
    {
      path: 'package-tag/list',
      element: <PackageTagList />
    },
    {
      path: 'package-category',
      element: <PackageCategory />
    },
    {
      path: 'package-category/list',
      element: <PackageCategoryList />
    },
    {
      path: 'package-inquiry',
      element: <PackageInquiry />
    },
    {
      path: 'inquiry-response',
      element: <InquiryResponse />
    },
    {
      path: 'tour-package-inquiry',
      element: <TourPackageInquirySetup />
    },
    {
      path: 'package-booking',
      element: <PackageBooking />
    },
    {
      path: 'refund-policy',
      element: <RefundPolicySetup />
    },
    {
      path: 'refund-policy/list',
      element: <RefundPolicyList />
    },
    {
      path: 'general-inquiry',
      element: <GeneralInquirySetup />
    },
    {
      path: 'email-setup',
      element: <MailSetup />
    },
    {
      path: 'tour-package-report',
      element: <TourPackageReport />
    }
  ]
};

export default TourRoutes;
