// --- @purchaseInventory module ---
import purchaseInventoryAxiosInstance from '@purchaseInventory/Utils/purchaseInventoryAxiosInstance';

// --- other modules ---
import { createUseLazyGet } from '@accounting/hooks/use-lazy-get.hook';

// Accounting's lazy GET hook bound to the purchase inventory base URL - see
// use-get.hook.js in this folder.
const useLazyGet = createUseLazyGet(purchaseInventoryAxiosInstance);

export default useLazyGet;
