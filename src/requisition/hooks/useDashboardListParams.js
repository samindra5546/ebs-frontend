// --- third-party packages ---
import { useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';

// --- @requisition module ---
import { ALL_STATUS_KEY } from '@requisition/components/requisition-dashboard/DashboardQuickInfo';
import {
  isRequisitionMode,
  modeOfTile,
  REQUISITION_MODE
} from '@requisition/utils/requisitionMode';
import { REQUISITION_DASHBOARD__ROUTE_PATH } from '@requisition/utils/routePathName';

// Maker: the dashboard listed "created by me" before modes existed.
// (Requisition Reports defaults to Approver - each page picks its own.)
const DEFAULT_DASHBOARD_MODE = REQUISITION_MODE.MAKER;

// The list's page-size choices; anything else in the URL falls back. Exported
// so the dashboard's DataTable offers exactly these (its own default adds
// 2000, which this parser would reject on the way back).
export const DASHBOARD_PAGE_SIZES = [10, 20, 50, 100, 500, 1000];
const PAGE_SIZES = DASHBOARD_PAGE_SIZES;
const DEFAULT_PAGE_SIZE = 10;

/**
 * The Filters panel's fields, in URL order. Each is kept as `f.<key>` - the
 * prefix keeps the panel's own `status` apart from the tile's `status` - and
 * only these are read back, so a hand-edited link cannot push other keys into
 * the GetAll request.
 */
export const DASHBOARD_FILTER_KEYS = [
  'requisitionCode',
  'departmentId',
  'status',
  'CreatedBy',
  'ApprovedBy',
  'priority',
  'requiredDateFrom',
  'requiredDateTo',
  'createdDateFrom',
  'createdDateTo'
];
const FILTER_PREFIX = 'f.';

// Option ids that are numbers. The URL hands every value back as a string, and
// the searchable dropdown matches its value with `===`, so "2" would leave
// Priority looking empty while the filter is in fact applied.
const NUMERIC_FILTER_KEYS = ['status', 'priority'];

const toPositiveInt = (value) => {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : null;
};

const hasValue = (value) =>
  value !== undefined && value !== null && String(value).trim() !== '';

const parseFilters = (searchParams) =>
  Object.fromEntries(
    DASHBOARD_FILTER_KEYS.map((key) => {
      const raw = searchParams.get(`${FILTER_PREFIX}${key}`)?.trim();
      const value =
        NUMERIC_FILTER_KEYS.includes(key) && /^\d+$/.test(raw ?? '')
          ? Number(raw)
          : raw;
      return [key, value];
    }).filter(([, value]) => hasValue(value))
  );

const parse = (searchParams) => {
  const tile = searchParams.get('status');
  const tileMode = modeOfTile(tile);
  const modeParam = searchParams.get('mode');
  const size = toPositiveInt(searchParams.get('size'));

  // No `mode` in the URL (an older link, or Maker, which is left out): take it
  // from the tile, so `?status=pendingForMe` still opens the review tiles.
  const mode = isRequisitionMode(modeParam)
    ? modeParam
    : (tileMode ?? DEFAULT_DASHBOARD_MODE);

  return {
    mode,
    // A tile from the other mode's group is not shown, so it cannot apply.
    statusKey: tileMode === mode ? tile : ALL_STATUS_KEY,
    filters: parseFilters(searchParams),
    page: toPositiveInt(searchParams.get('page')) ?? 1,
    pageSize: PAGE_SIZES.includes(size) ? size : DEFAULT_PAGE_SIZE
  };
};

// Defaults are left out, so the plain dashboard keeps its plain URL.
const toSearch = ({ mode, statusKey, filters, page, pageSize }) => {
  const params = new URLSearchParams();
  if (mode !== DEFAULT_DASHBOARD_MODE) params.set('mode', mode);
  if (statusKey !== ALL_STATUS_KEY) params.set('status', statusKey);
  DASHBOARD_FILTER_KEYS.forEach((key) => {
    if (hasValue(filters?.[key])) {
      params.set(`${FILTER_PREFIX}${key}`, String(filters[key]).trim());
    }
  });
  if (page > 1) params.set('page', String(page));
  if (pageSize !== DEFAULT_PAGE_SIZE) params.set('size', String(pageSize));

  const search = params.toString();
  return search ? `?${search}` : '';
};

/**
 * Everything that defines the dashboard list - mode, status tile, Filters
 * panel values, page and page size - kept in its URL
 * (`/requisition?mode=approver&status=pendingForMe&page=2`), so all of it
 * survives opening a requisition and coming back, a refresh, and browser Back.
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
  const [mode, setMode] = useState(initial.mode);
  const [statusKey, setStatusKey] = useState(initial.statusKey);
  const [filters, setFilters] = useState(initial.filters);
  const [page, setPage] = useState(initial.page);
  const [pageSize, setPageSize] = useState(initial.pageSize);

  const search = toSearch({ mode, statusKey, filters, page, pageSize });

  // State -> URL. `replace`: changing the mode, tile, filters or page is not a
  // step for browser Back to walk through.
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
      setMode(fromUrl.mode);
      setStatusKey(fromUrl.statusKey);
      setFilters(fromUrl.filters);
      setPage(fromUrl.page);
      setPageSize(fromUrl.pageSize);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  return {
    mode,
    setMode,
    statusKey,
    setStatusKey,
    filters,
    setFilters,
    page,
    setPage,
    pageSize,
    setPageSize,
    dashboardUrl: `${REQUISITION_DASHBOARD__ROUTE_PATH}${search}`
  };
}
