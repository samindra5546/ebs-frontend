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
import CodAdminOutlet from './outlets/CodAdminOutlet';
import CRMOutlet from './outlets/CRMOutlet';
import FlightAdminOutlet from './outlets/FlightAdminOutlet';
import GreetingsAdminOutlet from './outlets/GreetingsAdminOutlet';
import GroupFareAdminOutlet from './outlets/GroupFareAdminOutlet';
import InsuranceAdminOutlet from './outlets/InsuranceAdminOutlet';
import RequiredPassOutlet from './outlets/RequiredPassOutlet';
import SecurityAdminOutlet from './outlets/SecurityAdminOutlet';
import TourAdminOutlet from './outlets/TourAdminOutlet';
import UnauthorizedOutlet from './outlets/UnauthorizedOutlet';
import VisaAdminOutlet from './outlets/VisaAdminOutlet';
import HotelAdminOutlet from './outlets/HotelAdminOutlet';

// project routes
import AccountingRoutes from './accounting/AccountingRoutes';
import AdminPanelRoutes from './adminPanel/AdminPanelRoutes';
import AssetManagementRoutes from './assetManagement/AssetManagementRoutes';
import CodRoutes from './cashOnDelivery/CodRoutes';
import CRMRoutes from './crm/CRMRoutes';
import FlightRoutes from './flight/FlightRoutes';
import GreetingsRoutes from './greetings/GreetingsRoutes';
import GroupFareRoutes from './groupFare/GroupFareRoutes';
import InsuranceRoutes from './insurance/InsuranceRoutes';
import RequisitionAdminOutlet from './outlets/RequisitionAdminOutlet';
import RequisitionRoutes from './requisition/RequisitionRoutes';
import SecurityRoutes from './security/SecurityRoutes';
import TourRoutes from './tour/Routes';
import VisaRoutes from './visa/VisaRoutes';
import HotelRoutes from './hotel/Routes';
import { HotelBookingPreview } from './hotel/components/Reservation/booking-preview/HotelBookingPreview';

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
          element: <UnauthorizedOutlet />,
          children: [
            {
              path: '',
              element: <Login />
            }
          ]
        },

        // TODO: Must need remove, before merge
        {
          path: 'booking-preview',
          element: <UnauthorizedOutlet />,
          children: [
            {
              path: '',
              element: <HotelBookingPreview />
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
              element: <RequisitionAdminOutlet />,
              children: RequisitionRoutes
            },
            {
              path: '',
              element: <TourAdminOutlet />,
              children: TourRoutes
            },
            {
              path: '',
              element: <VisaAdminOutlet />,
              children: VisaRoutes
            },
            {
              path: '',
              element: <HotelAdminOutlet />,
              children: HotelRoutes
            },
            {
              element: <CRMOutlet />,
              children: CRMRoutes
            },
            {
              path: '',
              element: <GreetingsAdminOutlet />,
              children: GreetingsRoutes
            },
            {
              path: '',
              element: <CodAdminOutlet />,
              children: CodRoutes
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
