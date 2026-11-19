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
import useAccountingGET from '@accounting/hooks/use-get.hook';
import { API as PURCHASE_INVENTORY_API } from '@purchaseInventory/api/purchaseInventoryEndPoints';

const SEARCH_DEBOUNCE_MS = 500;

/**
 * Server-side product search for one detail row's Item Description picker.
 *
 * `api/Product/Search` is a purchase-inventory endpoint served on the
 * ACCOUNTING base URL (moved off the requisition service 2026-11-19), so it
 * goes through accounting's `useGET`, as purchase inventory's own pages and
 * the requisition Partner dropdowns do. The field still feeds the shared
 * AutoComplete through `options` rather than its own `asyncOptionsUrl`: this
 * hook owns the debounce, the paging params and the "search in flight" flag
 * the Enter-picks-the-single-result behaviour waits on.
 *
 * No request for an empty keyword (Keyword is required, min 1). Results are
 * cached per keyword by React Query, so retyping a search costs nothing.
 */
export default function useProductSearch(searchText) {
  const keyword = (searchText ?? '')
    .toString()
    .trim()
    .slice(0, PRODUCT_KEYWORD_MAX_LENGTH);
  const debouncedKeyword = useDebounce(keyword, SEARCH_DEBOUNCE_MS);

  const { data, isFetching } = useAccountingGET(
    PURCHASE_INVENTORY_API.PRODUCT_SEARCH,
    {
      Keyword: debouncedKeyword,
      PageNumber: 1,
      PageSize: PRODUCT_SEARCH_PAGE_SIZE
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
