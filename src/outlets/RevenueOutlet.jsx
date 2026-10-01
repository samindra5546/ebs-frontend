// --- third-party packages ---
import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';

// --- other modules ---
import Loading from '@accounting/components/common/Loading';
import revenueQueryClient from '@revenue/Utils/revenueQueryClient';

/**
 * Provides the revenue module its own React Query client, so its cache and
 * query keys are isolated from accounting's - same arrangement as
 * ReconciliationOutlet and AssetManagementAdminOutlet.
 */
const RevenueOutlet = () => {
  return (
    <Suspense fallback={<Loading />}>
      <QueryClientProvider client={revenueQueryClient}>
        <Outlet />
      </QueryClientProvider>
    </Suspense>
  );
};

export default RevenueOutlet;
