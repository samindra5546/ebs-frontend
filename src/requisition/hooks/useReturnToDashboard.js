// --- third-party packages ---
import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @requisition module ---
import { REQUISITION_DASHBOARD__ROUTE_PATH } from '@requisition/utils/routePathName';

const isDashboardUrl = (url) =>
  typeof url === 'string' &&
  (url === REQUISITION_DASHBOARD__ROUTE_PATH ||
    url.startsWith(`${REQUISITION_DASHBOARD__ROUTE_PATH}?`));

/**
 * Navigation state for a page the dashboard opens (View, Approval, Create /
 * Edit): the dashboard URL to come back to, tile filter and page included.
 */
export const dashboardReturnState = (dashboardUrl) => ({ dashboardUrl });

/**
 * Back to the dashboard list this page was opened from - same status tile,
 * page and page size - or the plain dashboard when there is none (a bookmark,
 * a link from elsewhere). Still a named destination, never navigate(-1), so it
 * holds up when there is no history to step back through.
 */
export default function useReturnToDashboard() {
  const { state } = useLocation();
  const navigate = useNavigate();

  const target = isDashboardUrl(state?.dashboardUrl)
    ? state.dashboardUrl
    : REQUISITION_DASHBOARD__ROUTE_PATH;

  return useCallback(() => navigate(target), [navigate, target]);
}
