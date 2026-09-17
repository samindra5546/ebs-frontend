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

const ReconciliationRoutes = [
  {
    path: 'ota-reconciliation',
    element: <OTAreconciliation />
  },
  {
    path: 'supplier-uploaded',
    element: <SupplierUploaded />
  }
];

export default ReconciliationRoutes;
