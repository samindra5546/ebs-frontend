import { lazy } from '@loadable/component';
const ChildPolicyList = lazy(() => import('./pages/ChildPolicyList'));
const LocationList = lazy(() => import('./pages/LocationList'));
const PackageCategoryList = lazy(() => import('./pages/PackageCategoryList'));
const PackageTagList = lazy(() => import('./pages/PackageTagList'));
const RefundPolicyList = lazy(() => import('./pages/RefundPolicyList'));
const TourReport = lazy(() => import('./pages/TourReport'));
const PackageList = lazy(() => import('./pages/PackageList'));
const BookedPackageListComponent = lazy(() =>
  import('../tour/pages/BookedPackage')
);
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
const PackageBooking = lazy(() => import('../tour/pages/PackageBooking'));

const MailSetup = lazy(() => import('./components/mail-setup/MailSetup'));

const BookingPackageInvoicePage = lazy(() =>
  import('./pages/bookingPackageInvoicePage')
);

const TagIdentifier = lazy(() => import('./pages/TagIdentifier'));

const TourRoutes = [
  {
    path: 'package-list/create',
    element: <Package />
  },
  {
    path: 'package-list',
    element: <PackageList />
  },
  {
    path: 'child-policy-list/create',
    element: <ChildPolicy />
  },
  {
    path: 'child-policy-list',
    element: <ChildPolicyList />
  },
  {
    path: 'tour-dashboard',
    element: <TourDashboard />
  },
  {
    path: 'booked-package',
    element: <BookedPackageListComponent />
  },
  {
    path: 'booking-package-invoice',
    element: <BookingPackageInvoicePage />
  },
  {
    path: 'general-policy',
    element: <GeneralPolicy />
  },

  {
    path: 'location-list/create',
    element: <Location />
  },
  {
    path: 'location-list',
    element: <LocationList />
  },
  {
    path: 'package-tag-list/create',
    element: <PackageTagSetup />
  },
  {
    path: 'package-tag-list',
    element: <PackageTagList />
  },
  {
    path: 'package-category-list/create',
    element: <PackageCategory />
  },
  {
    path: 'package-category-list',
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
    path: 'refund-policy-list/create',
    element: <RefundPolicySetup />
  },
  {
    path: 'refund-policy-list',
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
    element: <TourReport />
  },
  {
    path: 'tag-identifier',
    element: <TagIdentifier />
  }
];

export default TourRoutes;
