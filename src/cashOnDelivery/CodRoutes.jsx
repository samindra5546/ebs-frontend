import { lazy } from '@loadable/component';

/**
Always convert imports to lazy imports
**/
//#region Components Lazy Imports
// -- Reservation
const CodInquiryList = lazy(() => import('./pages/CodInquiryList'));
const CodInquiryRequestResponse = lazy(
  () => import('./pages/CodInquiryRequestResponse')
);
const CodInquiryCreation = lazy(() => import('./pages/CodInquiryCreation'));
const CodAssignInquiry = lazy(() => import('./pages/CodAssignInquiry'));
//#endregion

const CodRoutes = [
  {
    path: 'cod-inquiry-list',
    element: <CodInquiryList />
  },
  {
    path: 'cod-inquiry-list/response/:inquiryId',
    element: <CodInquiryRequestResponse />
  },
  {
    path: 'cod-inquiry-creation',
    element: <CodInquiryCreation />
  },
  {
    path: 'cod-assign',
    element: <CodAssignInquiry />
  }
];

export default CodRoutes;
