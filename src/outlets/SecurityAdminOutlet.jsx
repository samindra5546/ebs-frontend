import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';

const SecurityAdminOutlet = () => {
  return (
    <Suspense fallback={<CustomLoading />}>
      <Outlet />
    </Suspense>
  );
};

export default SecurityAdminOutlet;
