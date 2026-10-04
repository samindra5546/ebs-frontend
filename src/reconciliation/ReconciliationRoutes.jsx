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
  }
];

export default ReconciliationRoutes;
