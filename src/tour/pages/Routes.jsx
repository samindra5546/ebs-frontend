import { lazy } from '@loadable/component';
const ChildPolicyList = lazy(() => import('./ChildPolicyList'));
const NewBookingPage = lazy(() => import('./NewBookingPage'));
const LocationList = lazy(() => import('./LocationList'));
const PackageCategoryList = lazy(() => import('./PackageCategoryList'));
const PackageTagList = lazy(() => import('./PackageTagList'));
const RefundPolicyList = lazy(() => import('./RefundPolicyList'));
const TourReport = lazy(() => import('./TourReport'));
const PackageList = lazy(() => import('./PackageList'));
const BookedPackageListComponent = lazy(() => import('./BookedPackage'));
const HfConfigurationListPage = lazy(() => import('./HfConfigurationListPage'));
const HfConfigurationSetupPage = lazy(
  () => import('./HfConfigurationSetupPage')
);
const HfRateTypeListPage = lazy(() => import('./HfRateTypeListPage'));
const HfRateTypeSetupPage = lazy(() => import('./HfRateTypeSetupPage'));
const TourDashboard = lazy(() => import('./TourDashboard'));
const TourPackageInquirySetup = lazy(() => import('./TourPackageInquirySetup'));
const Package = lazy(() => import('./Package'));
const ChildPolicy = lazy(() => import('./ChildPolicy'));
const GeneralPolicy = lazy(
  () => import('../components/general-policy/GeneralPolicy')
);
const PackageCategory = lazy(() => import('./PackageCategory'));
const PackageTagSetup = lazy(() => import('./PackageTagSetup'));
const RefundPolicySetup = lazy(() => import('./RefundPolicySetup'));
const PackageInquiry = lazy(() => import('./PackageInquiry'));
const Location = lazy(() => import('./Location'));
const InquiryResponse = lazy(() => import('./InquiryResponse'));
const GeneralInquiryList = lazy(() => import('./GeneralInquiryList'));
const PackageBooking = lazy(() => import('./PackageBooking'));

const MailSetup = lazy(() => import('../components/mail-setup/MailSetup'));

const TagIdentifier = lazy(() => import('./TagIdentifier'));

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
