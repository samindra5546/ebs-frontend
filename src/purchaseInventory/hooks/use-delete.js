// --- @purchaseInventory module ---
import purchaseInventoryAxiosInstance from '@purchaseInventory/Utils/purchaseInventoryAxiosInstance';

// --- other modules ---
import { createUseDelete } from '@accounting/hooks/use-delete';

// Accounting's DELETE hook bound to the purchase inventory base URL - see
// use-get.hook.js in this folder.
const useDelete = createUseDelete(purchaseInventoryAxiosInstance);

export default useDelete;
