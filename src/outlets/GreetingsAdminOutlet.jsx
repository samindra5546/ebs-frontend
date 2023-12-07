import { QueryClientProvider } from '@tanstack/react-query';
import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import CustomLoading from '../flight/components/SharedLayouts/CustomLoading';
import greetingsQueryClient from '../greetings/helpers/greetingsQueryClient';

const GreetingsAdminOutlet = () => {
  return (
    <Suspense fallback={<CustomLoading />}>
      <QueryClientProvider client={greetingsQueryClient}>
        <Outlet />
      </QueryClientProvider>
    </Suspense>
  );
};

export default GreetingsAdminOutlet;
