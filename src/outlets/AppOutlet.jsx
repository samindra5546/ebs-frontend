import React, { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useUserContext } from '../context/UserProvider';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';
import InactivityWrapper from '../accounting/InactivityWrapper';

const AppOutlets = () => {
  const { userLoading } = useUserContext();

  // Scroll-to-top
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth'
    });
  }, [pathname]);

  return (
    <Suspense fallback={<CustomLoading />}>
      {userLoading ? (
        <CustomLoading />
      ) : (
        <InactivityWrapper>
          <Outlet />
        </InactivityWrapper>
      )}
    </Suspense>
  );
};

export default AppOutlets;
