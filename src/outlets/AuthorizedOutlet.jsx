import { motion } from 'framer-motion';
import React, { Suspense, useContext } from 'react';
import { Helmet } from 'react-helmet-async';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import NavigationPanels from '../common/components/NavigationPanels';
import Footer from '../common/components/NavigationPanels/Footer';
import { ThemeContext } from '../context/ThemeContext';
import { useUserContext } from '../context/UserProvider';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';
import MenuProvider from '../context/MenuProvider';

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
    <MenuProvider>
    <div
      id="main-wrapper"
      className={`show ${menuToggle ? 'menu-toggle' : ''} `}>
      <Helmet>
        <title>FirstTrip - Admin</title>
      </Helmet>
      <NavigationPanels />
      <div className="content-body">
        <div className="container-fluid main-content-scroll">
          <div className="outlet-container">
            <motion.div
              key={pathname}
              initial="initial"
              animate="in"
              variants={{
                initial: {
                  opacity: 0
                },
                in: {
                  opacity: 1
                },
                out: {
                  opacity: 0
                }
              }}
              transition={{
                type: 'tween',
                ease: 'easeInOut',
                duration: 0.8
              }}>
              <Suspense fallback={<CustomLoading />}>
                <Outlet />
              </Suspense>
            </motion.div>
          </div>
          <Footer />
        </div>
      </div>
    </div>
    </MenuProvider>
  );
};

export default AuthorizedOutlet;
