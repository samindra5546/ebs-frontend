// --- third-party packages ---
import { useMemo } from 'react';

// --- @requisition module ---
import {
  PRODUCT_KEYWORD_MAX_LENGTH,
  PRODUCT_SEARCH_PAGE_SIZE,
  toProductOptions
} from '@requisition/utils/requisitionProduct';

// --- other modules ---
import { useDebounce } from '@/shared/hooks/useDebounce';
import { API as PURCHASE_INVENTORY_API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import usePurchaseInventoryGET from '@purchaseInventory/hooks/use-get.hook';

const SEARCH_DEBOUNCE_MS = 500;

/**
 * Server-side product search for one detail row's Item Description picker.
 *
 * `api/Product/Search` is a purchase-inventory endpoint (moved off the
 * requisition service 2026-11-19), so it goes through purchase inventory's
 * `useGET`: its own base URL (the accounting server today) and the user's
 * X-Department-Id header, like the module's own pages. The field still feeds the shared
 * AutoComplete through `options` rather than its own `asyncOptionsUrl`: this
 * hook owns the debounce, the paging params and the "search in flight" flag
 * the Enter-picks-the-single-result behaviour waits on.
 *
 * `warehouseId` (optional) adds the WarehouseId param; other callers omit it.
 *
 * No request for an empty keyword (Keyword is required, min 1). Results are
 * cached per keyword by React Query, so retyping a search costs nothing.
 */
export default function useProductSearch(searchText, warehouseId) {
  const keyword = (searchText ?? '')
    .toString()
    .trim()
    .slice(0, PRODUCT_KEYWORD_MAX_LENGTH);
  const debouncedKeyword = useDebounce(keyword, SEARCH_DEBOUNCE_MS);

  const { data, isFetching } = usePurchaseInventoryGET(
    PURCHASE_INVENTORY_API.PRODUCT_SEARCH,
    {
      Keyword: debouncedKeyword,
      PageNumber: 1,
      PageSize: PRODUCT_SEARCH_PAGE_SIZE,
      // Only sent when given (stock issue narrows the search to its warehouse).
      ...(warehouseId ? { WarehouseId: warehouseId } : {})
    },
    Boolean(debouncedKeyword)
  );

  // Emptying the field clears the list at once instead of showing the last
  // keyword's results until the debounce catches up.
  const hasKeyword = Boolean(keyword && debouncedKeyword);
  const options = useMemo(
    () => (hasKeyword ? toProductOptions(data) : []),
    [hasKeyword, data]
  );

  return {
    options,
    isSearching:
      Boolean(keyword) && (keyword !== debouncedKeyword || isFetching)
  };
}
