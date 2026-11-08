// --- third-party packages ---
import { lazy } from '@loadable/component';

/**
 * Revenue module routes.
 *
 * Mounted in App.jsx under AuthorizedOutlet -> RevenueOutlet at `path: ''`, so
 * there is NO per-module URL prefix - each path below is top-level, same as the
 * asset and reconciliation modules.
 *
 * Always lazy, per the convention in the other route lists.
 */
const Revenue = lazy(() => import('./pages/Revenue/Revenue'));
const AddFiles = lazy(() => import('./pages/AddFiles/AddFiles'));
const RevenueTransactionLog = lazy(
  () => import('./pages/RevenueTransactionLog/RevenueTransactionLog')
);
const GlTextwiseCoaMap = lazy(
  () => import('./pages/GlTextwiseCoaMap/GlTextwiseCoaMap')
);
const RevenueColumnMapping = lazy(
  () => import('./pages/RevenueColumnMapping/RevenueColumnMapping')
);

const RevenueRoutes = [
  {
    path: 'revenue',
    element: <Revenue />
  },
  {
    // Nested under the list, same as the other modules' create/details routes.
    path: 'revenue/add-files',
    element: <AddFiles />
  },
  {
    path: 'revenue-transaction-log',
    element: <RevenueTransactionLog />
  },
  {
    path: 'gl-textwise-coa-map',
    element: <GlTextwiseCoaMap />
  },
  {
    path: 'column-mapping',
    element: <RevenueColumnMapping />
  }
];

export default RevenueRoutes;
