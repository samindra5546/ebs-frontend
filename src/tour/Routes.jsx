import { lazy } from '@loadable/component';
const ChildPolicyList = lazy(() => import('./pages/ChildPolicyList'));
const NewBookingPage = lazy(() => import('./pages/NewBookingPage'));
const LocationList = lazy(() => import('./pages/LocationList'));
const PackageCategoryList = lazy(() => import('./pages/PackageCategoryList'));
const PackageTagList = lazy(() => import('./pages/PackageTagList'));
const RefundPolicyList = lazy(() => import('./pages/RefundPolicyList'));
const TourReport = lazy(() => import('./pages/TourReport'));
const PackageList = lazy(() => import('./pages/PackageList'));
const BookedPackageListComponent = lazy(() => import('./pages/BookedPackage'));
const HfConfigurationListPage = lazy(() => import('./pages/HfConfigurationListPage'));
const HfConfigurationSetupPage = lazy(
  () => import('./pages/HfConfigurationSetupPage')
);
const HfRateTypeListPage = lazy(() => import('./pages/HfRateTypeListPage'));
const HfRateTypeSetupPage = lazy(() => import('./pages/HfRateTypeSetupPage'));
const TourDashboard = lazy(() => import('./pages/TourDashboard'));
const TourPackageInquirySetup = lazy(() => import('./pages/TourPackageInquirySetup'));
const Package = lazy(() => import('./pages/Package'));
const ChildPolicy = lazy(() => import('./pages/ChildPolicy'));
const GeneralPolicy = lazy(
  () => import('./components/general-policy/GeneralPolicy')
);
const PackageCategory = lazy(() => import('./pages/PackageCategory'));
const PackageTagSetup = lazy(() => import('./pages/PackageTagSetup'));
const RefundPolicySetup = lazy(() => import('./pages/RefundPolicySetup'));
const PackageInquiry = lazy(() => import('./pages/PackageInquiry'));
const Location = lazy(() => import('./pages/Location'));
const InquiryResponse = lazy(() => import('./pages/InquiryResponse'));
const GeneralInquiryList = lazy(() => import('./pages/GeneralInquiryList'));
const PackageBooking = lazy(() => import('./pages/PackageBooking'));

const MailSetup = lazy(() => import('./components/mail-setup/MailSetup'));

const TagIdentifier = lazy(() => import('./pages/TagIdentifier'));

const TourRoutes = [
  {
    path: 'hf-configuration',
    element: <HfConfigurationListPage />
  },
  {
    path: 'hf-configuration/create',
    element: <HfConfigurationSetupPage />
  },
  {
    path: 'hf-rate-type',
    element: <HfRateTypeListPage />
  },
  {
    path: 'hf-rate-type/create',
    element: <HfRateTypeSetupPage />
  },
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
    element: <GeneralInquiryList />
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
  },
  {
    path: 'new-booking',
    element: <NewBookingPage />
  }
];

export default TourRoutes;
