// --- third-party packages ---
import React, { Suspense } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { Outlet } from 'react-router-dom';

// --- other modules ---
import CustomLoading from '@/flight/components/SharedLayouts/CustomLoading';
import purchaseInventoryQueryClient from '@purchaseInventory/Utils/purchaseInventoryQueryClient';

const PurchaseInventoryOutlet = () => {
  return (
    <Suspense fallback={<CustomLoading />}>
      {/* Own query client, like asset management: purchase inventory has its
          own base URL (still the accounting server today). */}
      <QueryClientProvider client={purchaseInventoryQueryClient}>
        <Outlet />
      </QueryClientProvider>
    </Suspense>
  );
};

export default PurchaseInventoryOutlet;
