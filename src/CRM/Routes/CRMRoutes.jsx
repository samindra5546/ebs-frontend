import { lazy } from '@loadable/component';
const CRMUnassignedRequests = lazy(
  () =>
    import(
      '../pages/CRMActionCenter/CRMUnassignedRequests/CRMUnassignedRequests'
    )
);
const CRMRequestsAssigned = lazy(
  () =>
    import('../pages/CRMActionCenter/CRMRequestsAssigned/CRMRequestsAssigned')
);

const CRMRoutes = [
  {
    path: 'crm-unassigned-requests',
    element: <CRMUnassignedRequests />
  },
  {
    path: 'crm-requests-assigned-me',
    element: <CRMRequestsAssigned />
  }
];
export default CRMRoutes;
