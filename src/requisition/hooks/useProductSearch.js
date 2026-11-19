// --- third-party packages ---
import { useMemo } from 'react';

// --- @requisition module ---
import { API } from '@requisition/api/endpoints';
import useGET from '@requisition/hooks/useGet';
import {
  PRODUCT_KEYWORD_MAX_LENGTH,
  PRODUCT_SEARCH_PAGE_SIZE,
  toProductOptions
} from '@requisition/utils/requisitionProduct';

// --- other modules ---
import { useDebounce } from '@/shared/hooks/useDebounce';

const SEARCH_DEBOUNCE_MS = 500;

/**
 * Server-side product search for one detail row's Product field.
 *
 * Goes through the REQUISITION axios instance. That is why the field does not
 * use AutoComplete's own `asyncOptionsUrl` like the GL fields do: that path
 * fetches with accounting's `useGET`, i.e. the accounting service, where
 * `api/Product/Search` does not exist.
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

  const { data, isFetching } = useGET({
    apiEndpoint: API.PRODUCT_SEARCH__URL,
    queryParams: {
      Keyword: debouncedKeyword,
      PageNumber: 1,
      PageSize: PRODUCT_SEARCH_PAGE_SIZE
    },
    isEnable: Boolean(debouncedKeyword)
  });

  // Emptying the field clears the list at once instead of showing the last
  // keyword's results until the debounce catches up.
  const hasKeyword = Boolean(keyword && debouncedKeyword);
  const options = useMemo(
    () => (hasKeyword ? toProductOptions(data) : []),
    [hasKeyword, data]
  );

  return {
    options,
    isSearching: Boolean(keyword) && (keyword !== debouncedKeyword || isFetching)
  };
}
