// --- @purchaseInventory module ---
import purchaseInventoryAxiosInstance from '@purchaseInventory/Utils/purchaseInventoryAxiosInstance';

// --- other modules ---
import { createUsePut } from '@accounting/hooks/use-put.hook';

// Accounting's PUT hook bound to the purchase inventory base URL - see
// use-get.hook.js in this folder.
const usePut = createUsePut(purchaseInventoryAxiosInstance);

export default usePut;
