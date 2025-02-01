import { lazy } from '@loadable/component';

// CRM action center
const CRMLeadsCreateForm = lazy(
  () => import('./pages/CRMSupportReports/CRMAllLeads/CRMLeadsCreateForm')
);
const CRMMyArchivedRequests = lazy(
  () =>
    import(
      './pages/CRMActionCenter/CRMMyArchivedRequests/CRMMyArchivedRequests'
    )
);
const CRMCreateSupportTicket = lazy(
  () =>
    import(
      './pages/CRMActionCenter/CRMCreateSupportTicket/CRMCreateSupportTicket'
    )
);
const CRMMyOnHoldRequests = lazy(
  () =>
    import('./pages/CRMActionCenter/CRMMyOnHoldRequests/CRMMyOnHoldRequests')
);
const CRMSupportType = lazy(
  () => import('./pages/CRMActionCenter/CRMSupportType/CRMSupportType')
);
const CRMArchivedRequests = lazy(
  () => import('./pages/CRMAllSupport/CRMArchivedRequests/CRMArchivedRequests')
);
const CRMOnHoldRequests = lazy(
  () => import('./pages/CRMAllSupport/CRMOnHoldRequests/CRMOnHoldRequests')
);
const CRMResolvedRequests = lazy(
  () => import('./pages/CRMAllSupport/CRMResolvedRequests/CRMResolvedRequests')
);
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
const CRMSupportResponse = lazy(
  () => import('./pages/CRMAllSupport/CRMSupportResponse/CRMSupportResponse')
);
const CRMAllCustomers = lazy(
  () => import('./pages/CRMSupportReports/CRMAllCustomers/CRMAllCustomers')
);
const CRMAllTravelers = lazy(
  () => import('./pages/CRMSupportReports/CRMAllTravelers/CRMAllTravelers')
);
const CRMAllLeads = lazy(
  () => import('./pages/CRMSupportReports/CRMAllLeads/CRMAllLeads')
);
const CRMContactInquiry = lazy(() => import('./pages/CRMContactInquiry'));
const CRMCustomerProfile = lazy(
  () => import('./pages/CRMSupportReports/CRMAllCustomers/CRMCustomerProfile')
);
const CRMLeadsUpload = lazy(
  () => import('./pages/CRMSupportReports/CRMAllLeads/CRMLeadsUpload')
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
    path: 'crm-requests-assigned-me/response/:id',
    element: <CRMSupportResponse />
  },
  {
    path: 'crm-all-support-requests/response/:id',
    element: <CRMSupportResponse />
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
    path: 'crm-all-customers/crm-customer-profile/:id',
    element: <CRMCustomerProfile />
  },
  {
    path: 'crm-all-leads/create',
    element: <CRMLeadsCreateForm />
  },
  {
    path: 'crm-all-leads/update',
    element: <CRMLeadsCreateForm />
  },
  {
    path: 'crm-support-type',
    element: <CRMSupportType />
  },
  {
    path: 'crm-all-leads/upload',
    element: <CRMLeadsUpload />
  },
  {
    path: 'my-archived-requests',
    element: <CRMMyArchivedRequests />
  },
  {
    path: 'crm-contact-inquiry',
    element: <CRMContactInquiry />
  }
];

export default CRMRoutes;
