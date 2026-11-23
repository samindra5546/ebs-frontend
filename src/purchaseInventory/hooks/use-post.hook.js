// --- @purchaseInventory module ---
import purchaseInventoryAxiosInstance from '@purchaseInventory/Utils/purchaseInventoryAxiosInstance';

// --- other modules ---
import { createUsePost } from '@accounting/hooks/use-post.hook';

// Accounting's POST hook bound to the purchase inventory base URL - see
// use-get.hook.js in this folder.
const usePost = createUsePost(purchaseInventoryAxiosInstance);

export default usePost;
