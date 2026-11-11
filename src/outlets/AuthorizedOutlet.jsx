// --- third-party packages ---
import { Suspense, useContext } from 'react';
import { Helmet } from 'react-helmet-async';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

// --- other modules ---
import SystemSetupNotifier from '@accounting/systemSetup/SystemSetupNotifier';
import SystemSetupStatusProvider from '@accounting/systemSetup/SystemSetupStatusProvider';
import NavigationPanels from '@/common/components/NavigationPanels';
import Footer from '@/common/components/NavigationPanels/Footer';
import OdooShell from '@/common/components/OdooShell';
import NotificationProvider from '@/common/notifications/NotificationProvider';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { isOdooShell } from '@/constants/shellVariant';
import ConfigurationProvider from '@/context/ConfigurationProvider';
import { ThemeContext } from '@/context/ThemeContext';
import { useUserContext } from '@/context/UserProvider';
import CustomLoading from '@/flight/components/SharedLayouts/CustomLoading';

const AuthorizedOutlet = () => {
  const { menuToggle } = useContext(ThemeContext);
  const {
    userFound,
    requireUserPasswordUpdate,
    requireAuthenticatorSetup,
    isActionValidForUser
  } = useUserContext();
  const { pathname } = useLocation();

  if (!userFound) {
    return <Navigate to={'/login'} state={{ authSuccessRedirect: pathname }} />;
  }

  if (userFound && requireUserPasswordUpdate) {
    return <Navigate to={'/force-update-password'} replace={true} />;
  }

  if (userFound && requireAuthenticatorSetup) {
    return <Navigate to={'/force-update-authenticator'} replace={true} />;
  }

  const isPathAuthorizedForUser = isActionValidForUser(pathname);

  // Single seam for the app shell. `SHELL_VARIANT` in
  // src/constants/shellVariant.js selects which one mounts; 'sidebar' renders
  // the original NavHeader + Header + SideBar chrome completely unchanged.
  const useOdooShell = isOdooShell();
  const sidebarWrapperClass = menuToggle ? ' menu-toggle ' : ' ';
  const wrapperClass = useOdooShell ? 'odoo-shell' : sidebarWrapperClass;

  // System setup status lives here, OUTSIDE the `key={pathname}` wrapper below
  // (which remounts on every navigation), so it is fetched once per session
  // and the notifier can see each route change. See src/accounting/systemSetup.
  // Notifications sit here for the same reason: one hub connection per
  // session, not one per page.
  return (
    <SystemSetupStatusProvider>
      <SystemSetupNotifier />
      <NotificationProvider>
        <div id="main-wrapper" className={wrapperClass}>
          <Helmet>
            <title>USB-Matrix - Admin</title>
          </Helmet>
          {useOdooShell ? <OdooShell /> : <NavigationPanels />}
          <div className="content-body">
            <div className="container-fluid">
              <div key={pathname} className="outlet-container">
                <ConfigurationProvider>
                  <Suspense fallback={<CustomLoading />}>
                    {isPathAuthorizedForUser ? (
                      <Outlet />
                    ) : (
                      <UnauthorizedError />
                    )}
                  </Suspense>
                </ConfigurationProvider>
              </div>
              <Footer />
            </div>
          </div>
        </div>
      </NotificationProvider>
    </SystemSetupStatusProvider>
  );
};

export default AuthorizedOutlet;
