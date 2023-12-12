import { lazy } from '@loadable/component';
import CRMMyOnHoldRequests from './pages/CRMActionCenter/CRMMyOnHoldRequests/CRMMyOnHoldRequests';
import CRMOnHoldRequests from './pages/CRMAllSupport/CRMOnHoldRequests/CRMOnHoldRequests';
import CRMArchivedRequests from './pages/CRMAllSupport/CRMArchivedRequests/CRMArchivedRequests';
import CRMCreateSupportTicket from './pages/CRMActionCenter/CRMCreateSupportTicket/CRMCreateSupportTicket';
import CRMLeadsCreateForm from './components/CRMAllLeads/CRMLeadsCreateForm';
import CRMResolvedRequests from './pages/CRMAllSupport/CRMResolvedRequests/CRMResolvedRequests';

// CRM action center
const CRMUnassignedRequests = lazy(
  () =>
    import(
      './pages/CRMActionCenter/CRMUnassignedRequests/CRMUnassignedRequests'
    )
);
const CRMRequestsAssigned = lazy(
  () =>
    import('./pages/CRMActionCenter/CRMRequestsAssigned/CRMRequestsAssigned')
);

// CRM all support
const CRMAllSupportRequests = lazy(
  () =>
    import('./pages/CRMAllSupport/CRMAllSupportRequests/CRMAllSupportRequests')
);
const CRMAllInProgressRequests = lazy(
  () =>
    import(
      './pages/CRMAllSupport/CRMAllInProgressRequests/CRMAllInProgressRequests'
    )
);

// CRM all support reports
const CRMAllCustomers = lazy(
  () => import('./pages/CRMSupportReports/CRMAllCustomers/CRMAllCustomers')
);
const CRMAllTravelers = lazy(
  () => import('./pages/CRMSupportReports/CRMAllTravelers/CRMAllTravelers')
);
const CRMAllLeads = lazy(
  () => import('./pages/CRMSupportReports/CRMAllLeads/CRMAllLeads')
);
const CRMCustomerProfile = lazy(
  () => import('./pages/CRMSupportReports/CRMAllCustomers/CRMCustomerProfile')
);

const CRMRoutes = [
  {
    path: 'crm-create-support-ticket',
    element: <CRMCreateSupportTicket />
  },
  {
    path: 'crm-unassigned-requests',
    element: <CRMUnassignedRequests />
  },
  {
    path: 'crm-requests-assigned-me',
    element: <CRMRequestsAssigned />
  },
  {
    path: 'crm-my-on-hold-requests',
    element: <CRMMyOnHoldRequests />
  },
  {
    path: 'crm-all-support-requests',
    element: <CRMAllSupportRequests />
  },
  {
    path: 'crm-in-progress-requests',
    element: <CRMAllInProgressRequests />
  },
  {
    path: 'crm-resolved-requests',
    element: <CRMResolvedRequests />
  },
  {
    path: 'crm-archived-requests',
    element: <CRMArchivedRequests />
  },
  {
    path: 'cmr-on-hold-requests',
    element: <CRMOnHoldRequests />
  },
  {
    path: 'crm-all-customers',
    element: <CRMAllCustomers />
  },
  {
    path: 'crm-all-travelers',
    element: <CRMAllTravelers />
  },
  {
    path: 'crm-all-leads',
    element: <CRMAllLeads />
  },
  {
    path: 'crm-customer-profile/:customer_id',
    element: <CRMCustomerProfile />
  },
  {
    path: 'crm-create-lead',
    element: <CRMLeadsCreateForm />
  }
];

export default CRMRoutes;
