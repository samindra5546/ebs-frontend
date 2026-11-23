// --- third-party packages ---
import { lazy } from '@loadable/component';

/**
 * Reconciliation module routes.
 *
 * Mounted in App.jsx under AuthorizedOutlet -> ReconciliationOutlet at
 * `path: ''`, so there is NO per-module URL prefix - each path below is
 * top-level, same as the asset module.
 *
 * Always lazy, per the convention in the other route lists.
 */
const OTAreconciliation = lazy(
  () => import('./pages/OTAreconciliation/OTAreconciliation')
);
const SupplierUploaded = lazy(
  () => import('./pages/SupplierUploaded/SupplierUploaded')
);
const StatementUploadDetails = lazy(
  () => import('./pages/SupplierUploaded/StatementUploadDetails')
);
const RunHistory = lazy(() => import('./pages/RunHistory/RunHistory'));
const RunDetails = lazy(() => import('./pages/RunHistory/RunDetails'));
const BankReconciliationSettings = lazy(
  () => import('./pages/BankReconciliationSettings/BankReconciliationSettings')
);
const BankReconciliation = lazy(
  () => import('./pages/BankReconciliation/BankReconciliation')
);
const BankUploaded = lazy(() => import('./pages/BankUploaded/BankUploaded'));
const BankStatementDetails = lazy(
  () => import('./pages/BankUploaded/BankStatementDetails')
);
const BankRunHistory = lazy(
  () => import('./pages/BankRunHistory/BankRunHistory')
);
const BankRunDetails = lazy(
  () => import('./pages/BankRunHistory/BankRunDetails')
);
const BankStatementFormat = lazy(
  () => import('./pages/BankStatementFormat/BankStatementFormat')
);
const BankStatementFormatForm = lazy(
  () => import('./pages/BankStatementFormat/BankStatementFormatForm')
);
const BankMfsFormat = lazy(
  () => import('./pages/TopUpReconciliation/BankMfsFormat/BankMfsFormat')
);
const BankMfsFormatForm = lazy(
  () => import('./pages/TopUpReconciliation/BankMfsFormat/BankMfsFormatForm')
);
const TopUpListFormat = lazy(
  () => import('./pages/TopUpReconciliation/TopUpListFormat/TopUpListFormat')
);
const TopUpListFormatForm = lazy(
  () =>
    import('./pages/TopUpReconciliation/TopUpListFormat/TopUpListFormatForm')
);
const TopUpReconciliationSettings = lazy(
  () =>
    import('./pages/TopUpReconciliation/Settings/TopUpReconciliationSettings')
);
const TopUpReconciliation = lazy(
  () => import('./pages/TopUpReconciliation/Upload/TopUpReconciliation')
);
const TopUpReconciliationList = lazy(
  () => import('./pages/TopUpReconciliation/List/TopUpReconciliationList')
);
const TopUpUploadedList = lazy(
  () => import('./pages/TopUpReconciliation/List/TopUpUploadedList')
);
const TopUpReconciliationDetails = lazy(
  () => import('./pages/TopUpReconciliation/List/TopUpReconciliationDetails')
);

const ReconciliationRoutes = [
  {
    path: 'ota-reconciliation',
    element: <OTAreconciliation />
  },
  {
    path: 'supplier-uploaded',
    element: <SupplierUploaded />
  },
  {
    // Nested under the list rather than a bare `:id/details`, which as a
    // top-level path would match almost anything and shadow other routes.
    path: 'supplier-uploaded/:id/details',
    element: <StatementUploadDetails />
  },
  {
    path: 'run-history',
    element: <RunHistory />
  },
  {
    // Nested under the list, same reason as the statement details route: a
    // bare `:id/details` at top level would match almost anything.
    path: 'run-history/:id/details',
    element: <RunDetails />
  },
  {
    path: 'bank-reconciliation-settings',
    element: <BankReconciliationSettings />
  },
  {
    path: 'bank-reconciliation',
    element: <BankReconciliation />
  },
  {
    path: 'bank-uploaded',
    element: <BankUploaded />
  },
  {
    // Nested under the list, same reason as the other details routes.
    path: 'bank-uploaded/:id/details',
    element: <BankStatementDetails />
  },
  {
    path: 'bank-run-history',
    element: <BankRunHistory />
  },
  {
    // Nested under the list, same reason as the other details routes.
    path: 'bank-run-history/:id/details',
    element: <BankRunDetails />
  },
  {
    path: 'bank-statement-format',
    element: <BankStatementFormat />
  },
  {
    // Create and edit are one page; nested under the list so both share its
    // first path segment - and with it the list's menu permission.
    path: 'bank-statement-format/create',
    element: <BankStatementFormatForm />
  },
  {
    path: 'bank-statement-format/:id/edit',
    element: <BankStatementFormatForm />
  },
  { path: 'topup-bank-statement-format', element: <BankMfsFormat /> },
  {
    path: 'topup-bank-statement-format/create',
    element: <BankMfsFormatForm />
  },
  {
    path: 'topup-bank-statement-format/:id/edit',
    element: <BankMfsFormatForm />
  },
  { path: 'topup-reconciliation-format', element: <TopUpListFormat /> },
  {
    path: 'topup-reconciliation-format/create',
    element: <TopUpListFormatForm />
  },
  {
    path: 'topup-reconciliation-format/:id/edit',
    element: <TopUpListFormatForm />
  },
  {
    path: 'topup-reconciliation-settings',
    element: <TopUpReconciliationSettings />
  },
  { path: 'topup-reconciliation', element: <TopUpReconciliation /> },
  { path: 'topup-uploaded', element: <TopUpUploadedList /> },
  { path: 'topup-run-history', element: <TopUpReconciliationList /> },
  {
    path: 'topup-run-history/:id/details',
    element: <TopUpReconciliationDetails />
  }
];

export default ReconciliationRoutes;
