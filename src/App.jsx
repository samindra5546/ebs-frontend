// --- third-party packages ---
import { lazy } from '@loadable/component';
import { RouterProvider } from 'react-router-dom';

// --- other modules ---
import AccountingRoutes from '@/accounting/AccountingRoutes';
// 2026-10-13: AdminPanelRoutes is no longer mounted - its one live page
// (push-notification-permission) moved into AdminRoutes, the rest are discarded.
// import AdminPanelRoutes from '@/adminPanel/AdminPanelRoutes';
import AssetManagementRoutes from '@/assetManagement/AssetManagementRoutes';
import SetupAuthenticator from '@/common/pages/Auth/SetupAuthenticator';
import ErrorComponent from '@/common/pages/Error/ErrorComponent';
import AccountingAdminOutlet from '@/outlets/AccountingAdminOutlet';
// import AdminPanelOutlet from '@/outlets/AdminPanelOutlet';
import AppOutlet from '@/outlets/AppOutlet';
import AssetManagementAdminOutlet from '@/outlets/AssetManagementAdminOutlet';
import AuthorizedOutlet from '@/outlets/AuthorizedOutlet';
import PurchaseInventoryOutlet from '@/outlets/PurchaseInventoryOutlet';
import ReconciliationOutlet from '@/outlets/ReconciliationOutlet';
import RequisitionAdminOutlet from '@/outlets/RequisitionAdminOutlet';
import RevenueOutlet from '@/outlets/RevenueOutlet';
import SecurityAdminOutlet from '@/outlets/SecurityAdminOutlet';
import PurchaseInventoryRoutes from '@/purchaseInventory/PurchaseInventoryRoutes';
import ReconciliationRoutes from '@/reconciliation/ReconciliationRoutes';
import RequisitionRoutes from '@/requisition/RequisitionRoutes';
import RevenueRoutes from '@/revenue/RevenueRoutes';
import AdminRoutes from '@/security/AdminRoutes';
import { buildBrowserRouter } from '@/utilities/routerUtils';

//#region Lazy imports
const HomePage = lazy(() => import('./common/pages/Home/HomePage'));
const Login = lazy(() => import('./common/pages/Auth/Login'));
const NotFoundError = lazy(() => import('./common/pages/Error/NotFoundError'));
const ChangeDefaultPassword = lazy(
  () => import('./common/pages/Auth/ChangeDefaultPassword')
);
//#endregion

const MainApp = () => {
  const appRoutes = [
    {
      path: '/',
      element: <AppOutlet />,
      errorElement: <ErrorComponent />,
      children: [
        //auth
        {
          path: 'login',
          element: <Login />
        },

        //change default password
        {
          path: 'force-update-password',
          element: <ChangeDefaultPassword />
        },

        //set default authenticator
        {
          path: 'force-update-authenticator',
          element: <SetupAuthenticator />
        },

        // main layout
        {
          path: '',
          element: <AuthorizedOutlet />,
          children: [
            {
              path: '',
              element: <HomePage />
            },
            {
              path: '',
              element: <SecurityAdminOutlet />,
              children: AdminRoutes
            },
            // 2026-10-13: see the AdminPanelRoutes import note above.
            // {
            //   path: '',
            //   element: <AdminPanelOutlet />,
            //   children: AdminPanelRoutes
            // },
            {
              path: '',
              element: <AccountingAdminOutlet />,
              children: AccountingRoutes
            },
            {
              path: '',
              element: <AssetManagementAdminOutlet />,
              children: AssetManagementRoutes
            },
            {
              path: '',
              element: <PurchaseInventoryOutlet />,
              children: PurchaseInventoryRoutes
            },
            {
              path: '',
              element: <RequisitionAdminOutlet />,
              children: RequisitionRoutes
            },
            {
              path: '',
              element: <ReconciliationOutlet />,
              children: ReconciliationRoutes
            },
            {
              path: '',
              element: <RevenueOutlet />,
              children: RevenueRoutes
            },
            // inner 404 page
            {
              path: '*',
              element: <NotFoundError />
            }
          ]
        },
        // outer 404 page
        {
          path: '*',
          element: <NotFoundError />
        }
      ]
    }
  ];

  const router = buildBrowserRouter(appRoutes);
  return <RouterProvider router={router} />;
};

export default MainApp;
