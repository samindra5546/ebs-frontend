// --- @purchaseInventory module ---
import purchaseInventoryAxiosInstance from '@purchaseInventory/Utils/purchaseInventoryAxiosInstance';

// --- other modules ---
import { createUseGET } from '@accounting/hooks/use-get.hook';

// Accounting's GET hook bound to the purchase inventory base URL (and its
// X-Department-Id header). Built from the same factory, so the two never drift.
// Use it for purchase inventory endpoints only; accounting lookups go through
// `@accounting/hooks/use-get.hook` (imported as useAccountingGET).
const useGET = createUseGET(purchaseInventoryAxiosInstance);

export default useGET;
