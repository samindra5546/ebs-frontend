import { lazy } from '@loadable/component';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import './scss/main.scss';

//outlets
import AppOutlet from './outlets/AppOutlet';
import AuthorizedOutlet from './outlets/AuthorizedOutlet';
import FlightAdminOutlet from './outlets/FlightAdminOutlet';
import RequiredPassOutlet from './outlets/RequiredPassOutlet';
import UnauthorizedOutlet from './outlets/UnauthorizedOutlet';
import CRMOutlet from './outlets/CRMOutlet';

// project routes
import AccountingRoutes from './accounting/AccountingRoutes';
import FlightRoutes from './flight/FlightRoutes';
import InsuranceRoutes from './insurance/InsuranceRoutes';
import AccountingAdminOutlet from './outlets/AccountingAdminOutlet';
import InsuranceAdminOutlet from './outlets/InsuranceAdminOutlet';
import TourAdminOutlet from './outlets/TourAdminOutlet';
import GroupFareAdminOutlet from './outlets/GroupFareAdminOutlet';
import GroupFareRoutes from './groupFare/GroupFareRoutes';
import TourRoutes from './tour/Routes';
import CRMRoutes from './CRM/Routes/CRMRoutes';

//#region Lazy imports
const ChangeDefaultPassword = lazy(
  () => import('./common/pages/Auth/ChangeDefaultPassword')
);

// auth
const Login = lazy(() => import('./common/pages/Auth/Login'));
const ChangePassword = lazy(() => import('./common/pages/Auth/ChangePassword'));

//not found page
const Error404 = lazy(() => import('./common/pages/Error/Error404'));
const ErrorComponent = lazy(
  () => import('./common/pages/Error/ErrorComponent')
);

// dashboard
const HomePage = lazy(() => import('./common/pages/Home/HomePage'));
//#endregion

const MainApp = () => {
  const router = createBrowserRouter([
    {
      path: '/',
      element: <AppOutlet />,
      children: [
        //auth
        {
          path: 'login',
          element: <UnauthorizedOutlet />,
          children: [
            {
              path: '',
              element: <Login />
            }
          ]
        },

        //change default password
        {
          path: 'change-default-password',
          element: <RequiredPassOutlet />,
          children: [
            //change default password
            {
              path: '',
              element: <ChangeDefaultPassword />
            }
          ]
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
              path: 'change-password',
              element: <ChangePassword />
            },
            {
              path: '',
              element: <FlightAdminOutlet />,
              children: FlightRoutes
            },
            {
              path: '',
              element: <InsuranceAdminOutlet />,
              children: InsuranceRoutes
            },
            {
              path: '',
              element: <GroupFareAdminOutlet />,
              children: GroupFareRoutes
            },
            {
              path: "",
              element: <AccountingAdminOutlet />,
              children: AccountingRoutes
            },
            {
              path: '',
              element: <TourAdminOutlet />,
              children: TourRoutes
            },
            {
              path: '',
              element: <CRMOutlet />,
              children: CRMRoutes
            }
          ]
        },

        // not found page
        {
          path: '*',
          element: <Error404 />
        }
      ],
      errorElement: <ErrorComponent />
    }
  ]);

  return <RouterProvider router={router} />;
};

export default MainApp;
