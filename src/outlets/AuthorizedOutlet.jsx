import React, { Suspense, useContext } from 'react';
import { Helmet } from 'react-helmet-async';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import NavigationPanels from '../common/components/NavigationPanels';
import Footer from '../common/components/NavigationPanels/Footer';
import { ThemeContext } from '../context/ThemeContext';
import { useUserContext } from '../context/UserProvider';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';

const AuthorizedOutlet = () => {
  const { menuToggle } = useContext(ThemeContext);
  const { userFound, isPasswordUpdatedByUser } = useUserContext();
  const { pathname } = useLocation();

  if (userFound && !isPasswordUpdatedByUser) {
    return <Navigate to={'/change-default-password'} replace={true} />;
  }

  if (!userFound) {
    return <Navigate to={'/login'} state={{ authSuccessRedirect: pathname }} />;
  }

  return (
    <div
      id="main-wrapper"
      className={`show ${menuToggle ? 'menu-toggle' : ''} `}>
      <Helmet>
        <title>FirstTrip - Admin</title>
      </Helmet>
      <NavigationPanels />
      <div className="content-body">
        <div className="container-fluid">
          <div className="outlet-container">
            <Suspense fallback={<CustomLoading />}>
              <div key={pathname} className="fade-in">
                <Outlet />
              </div>
            </Suspense>
          </div>
          <Footer />
        </div>
      </div>
    </div>
  );
};

export default AuthorizedOutlet;
