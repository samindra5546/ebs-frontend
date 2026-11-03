// --- third-party packages ---
import { useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';

// --- @requisition module ---
import { ALL_STATUS_KEY } from '@requisition/components/requisition-dashboard/DashboardQuickInfo';
import { REQUISITION_DASHBOARD__ROUTE_PATH } from '@requisition/utils/routePathName';
import { STATUS_CODE_REF } from '@requisition/utils/statusNameCode';

// CommonTable's page-size choices; anything else in the URL falls back.
const PAGE_SIZES = [10, 20, 50, 100, 500, 1000];
const DEFAULT_PAGE_SIZE = 10;

const toPositiveInt = (value) => {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : null;
};

const parse = (searchParams) => {
  const status = searchParams.get('status');
  const size = toPositiveInt(searchParams.get('size'));

  return {
    statusKey: Object.prototype.hasOwnProperty.call(STATUS_CODE_REF, status)
      ? status
      : ALL_STATUS_KEY,
    page: toPositiveInt(searchParams.get('page')) ?? 1,
    pageSize: PAGE_SIZES.includes(size) ? size : DEFAULT_PAGE_SIZE
  };
};

// Defaults are left out, so the plain dashboard keeps its plain URL.
const toSearch = ({ statusKey, page, pageSize }) => {
  const params = new URLSearchParams();
  if (statusKey !== ALL_STATUS_KEY) params.set('status', statusKey);
  if (page > 1) params.set('page', String(page));
  if (pageSize !== DEFAULT_PAGE_SIZE) params.set('size', String(pageSize));

  const search = params.toString();
  return search ? `?${search}` : '';
};

/**
 * The dashboard list's status tile, page and page size, kept in its URL
 * (`/requisition?status=rejected&page=2`) so they survive opening a
 * requisition and coming back, a refresh, and browser Back.
 *
 * React state stays the source of truth and is mirrored into the URL, rather
 * than reading the URL directly: CommonTable's page-size pick calls `setSize`
 * and then `setPage(1)` in one tick, and two back-to-back URL writes would each
 * start from the same old URL - the second would undo the first.
 *
 * `dashboardUrl` is what the pages the dashboard opens are handed (see
 * useReturnToDashboard), so their back arrow returns to this exact list.
 */
export default function useDashboardListParams() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const [initial] = useState(() => parse(searchParams));
  const [statusKey, setStatusKey] = useState(initial.statusKey);
  const [page, setPage] = useState(initial.page);
  const [pageSize, setPageSize] = useState(initial.pageSize);

  const search = toSearch({ statusKey, page, pageSize });

  // State -> URL. `replace`: changing the tile or page is not a step for
  // browser Back to walk through.
  useEffect(() => {
    if (location.search !== search) {
      setSearchParams(search, { replace: true });
    }
    // Only when the state changes; a URL change is handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  // URL -> state, for a navigation that did not come from here - e.g. the
  // Dashboard menu link while already on a filtered dashboard, which should
  // land on the plain list. After our own write the two already agree.
  useEffect(() => {
    const fromUrl = parse(searchParams);
    if (toSearch(fromUrl) !== search) {
      setStatusKey(fromUrl.statusKey);
      setPage(fromUrl.page);
      setPageSize(fromUrl.pageSize);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  return {
    statusKey,
    setStatusKey,
    page,
    setPage,
    pageSize,
    setPageSize,
    dashboardUrl: `${REQUISITION_DASHBOARD__ROUTE_PATH}${search}`
  };
}
