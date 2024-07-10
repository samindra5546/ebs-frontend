import React, { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useUserContext } from '../context/UserProvider';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';

const AppOutlets = () => {
  const { userLoading } = useUserContext();
  console.log(userLoading);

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
      {userLoading ? <CustomLoading /> : <Outlet />}
    </Suspense>
  );
};

export default AppOutlets;
