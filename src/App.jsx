import { lazy } from '@loadable/component';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import './scss/main.scss';

//outlets
import AppOutlet from './outlets/AppOutlet';
import AuthorizedOutlet from './outlets/AuthorizedOutlet';
import FlightAdminOutlet from './outlets/FlightAdminOutlet';
import RequiredPassOutlet from './outlets/RequiredPassOutlet';
import UnauthorizedOutlet from './outlets/UnauthorizedOutlet';
import AccountingAdminOutlet from './outlets/AccountingAdminOutlet';
import InsuranceAdminOutlet from './outlets/InsuranceAdminOutlet';
import TourAdminOutlet from './outlets/TourAdminOutlet';
import VisaAdminOutlet from './outlets/VisaAdminOutlet';

// project routes
import AccountingRoutes from './accounting/AccountingRoutes';
import FlightRoutes from './flight/FlightRoutes';
import TourRoutes from './tour/Routes';
import InsuranceRoutes from './insurance/InsuranceRoutes';
import VisaRoutes from './visa/VisaRoutes';
import InquiryResponseVisa from './visa/pages/InquiryResponseVisa';

//#region Lazy imports
const ChangeDefaultPassword = lazy(() =>
  import('./common/pages/Auth/ChangeDefaultPassword')
);

// auth
const Login = lazy(() => import('./common/pages/Auth/Login'));
const ChangePassword = lazy(() => import('./common/pages/Auth/ChangePassword'));

//not found page
const Error404 = lazy(() => import('./common/pages/Error/Error404'));
const ErrorComponent = lazy(() =>
  import('./common/pages/Error/ErrorComponent')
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
              element: <AccountingAdminOutlet />,
              children: AccountingRoutes
            },
            {
              path: '',
              element: <TourAdminOutlet />,
              children: TourRoutes
            },
            {
              path: 'visa',
              element: <VisaAdminOutlet />,
              children: VisaRoutes
            },
            {
              path: 'inquiry-response-visa',
              element: <InquiryResponseVisa />,
              children: VisaRoutes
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
