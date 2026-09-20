import { lazy } from '@loadable/component';
import { RouterProvider } from 'react-router-dom';
import { buildBrowserRouter } from './utilities/routerUtils';

// Error component
import ErrorComponent from './common/pages/Error/ErrorComponent';

//outlets
import AccountingAdminOutlet from './outlets/AccountingAdminOutlet';
import AdminPanelOutlet from './outlets/AdminPanelOutlet';
import AppOutlet from './outlets/AppOutlet';
import AssetManagementAdminOutlet from './outlets/AssetManagementAdminOutlet';
import AuthorizedOutlet from './outlets/AuthorizedOutlet';
import SecurityAdminOutlet from './outlets/SecurityAdminOutlet';
import RequisitionAdminOutlet from './outlets/RequisitionAdminOutlet';
import PurchaseInventoryOutlet from './outlets/PurchaseInventoryOutlet';
import ReconciliationOutlet from './outlets/ReconciliationOutlet';

// project routes
import SetupAuthenticator from './common/pages/Auth/SetupAuthenticator';
import SecurityRoutes from './security/SecurityRoutes';
import AdminPanelRoutes from './adminPanel/AdminPanelRoutes';
import AccountingRoutes from './accounting/AccountingRoutes';
import AssetManagementRoutes from './assetManagement/AssetManagementRoutes';
import RequisitionRoutes from './requisition/RequisitionRoutes';
import PurchaseInventoryRoutes from './purchaseInventory/PurchaseInventoryRoutes';
import ReconciliationRoutes from './reconciliation/ReconciliationRoutes';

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
              children: SecurityRoutes
            },
            {
              path: '',
              element: <AdminPanelOutlet />,
              children: AdminPanelRoutes
            },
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
