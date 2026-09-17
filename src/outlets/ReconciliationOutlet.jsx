// --- third-party packages ---
import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';

// --- other modules ---
import CustomLoading from '@/flight/components/SharedLayouts/CustomLoading';
import reconciliationQueryClient from '@/reconciliation/Utils/reconciliationQueryClient';

/**
 * Provides the reconciliation module its own React Query client, so its cache
 * and query keys are isolated from accounting's - same arrangement as
 * AssetManagementAdminOutlet.
 */
const ReconciliationOutlet = () => {
  return (
    <Suspense fallback={<CustomLoading />}>
      <QueryClientProvider client={reconciliationQueryClient}>
        <Outlet />
      </QueryClientProvider>
    </Suspense>
  );
};

export default ReconciliationOutlet;
