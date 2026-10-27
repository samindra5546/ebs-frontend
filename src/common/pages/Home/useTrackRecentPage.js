// --- third-party packages ---
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// --- other modules ---
import { useUserContext } from '@/context/UserProvider';

// --- local ---
import { recordRecentPage } from './landingPageStore';

const containsRoute = (route, nodes = []) =>
  nodes.some(
    (node) =>
      node?.frontendRoute === route ||
      containsRoute(route, node?.children ?? [])
  );

// The navbar root menu (e.g. "Reports") the route sits under, at any depth.
// Null for a root-level leaf - that root IS the page, so naming it twice in
// the Recently visited row says nothing - and for a route not in this tree.
const rootMenuNameFor = (route, menuData = []) => {
  const root = menuData.find(
    (node) =>
      node?.frontendRoute === route ||
      containsRoute(route, node?.children ?? [])
  );
  return root && root.frontendRoute !== route ? (root.name ?? null) : null;
};

/**
 * Records every visit to an authorized menu page for the landing page's
 * Recently visited list. Anything that is not a menu (`/`, `/user-profile`,
 * an unknown URL) has no authorized menu entry and is skipped.
 *
 * Called from MenuProvider, the one place that holds the current module's
 * menu tree. `menuData` must be the query's own array (stable between
 * renders), not a `?? []` fallback, or this re-runs on every render.
 *
 * Re-runs when the tree reloads, not only on navigation: after a jump to a
 * page in ANOTHER module the first run still sees the old module's tree, so
 * the root menu name is only known once the new tree arrives.
 */
const useTrackRecentPage = (menuData) => {
  const { pathname } = useLocation();
  const { userData, getAuthorizedMenuByPath } = useUserContext() ?? {};
  const userId = userData?.id;

  useEffect(() => {
    const route = getAuthorizedMenuByPath?.(pathname)?.frontendRoute;
    if (!userId || !route) return;
    recordRecentPage(userId, {
      route,
      menuName: rootMenuNameFor(route, menuData ?? [])
    });
  }, [pathname, menuData, userId, getAuthorizedMenuByPath]);
};

export default useTrackRecentPage;
