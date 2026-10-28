// --- third-party packages ---
import { useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';

// --- other modules ---
import { menuLabel } from '@/common/components/OdooShell/OdooMenuSearch';
import { useUserContext } from '@/context/UserProvider';
import { convertToTitleCase } from '@/utilities/helperUtils';
import { getActiveBranch } from '@/utilities/localStorage';

const byModuleThenLabel = (a, b) =>
  `${a.moduleName ?? ''}`.localeCompare(`${b.moduleName ?? ''}`) ||
  a.label.localeCompare(b.label);

/**
 * Every page the signed-in user may open, keyed by menu route, built from the
 * menu permissions UserProvider already holds - so nothing here is a new
 * request.
 *
 * Module names come from the module list. Same query key, under the same root
 * query client, as MenuProvider's own module query, and the shell keeps that
 * one mounted, so `refetchOnMount: false` makes this read its cached answer
 * instead of fetching again.
 *
 * @returns {{
 *   pages: {
 *     route: string, menuId: string | null, label: string,
 *     moduleName: string | null
 *   }[],
 *   getPage: (route: string) => object | null,
 *   getPageByMenuId: (menuId: string) => object | null,
 *   isLoading: boolean
 * }}
 */
const usePageDirectory = () => {
  const { authorizedMenus, userLoading } = useUserContext() ?? {};
  const branch = getActiveBranch();

  const { data: moduleResponse } = useQuery(
    ['/api/Module/DropdownForUserWiseModules'],
    {
      enabled: !!branch?.branchId,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false
    }
  );

  const pagesByRoute = useMemo(() => {
    const moduleNames = new Map(
      (moduleResponse?.data ?? []).map((module) => [
        `${module?.id}`,
        convertToTitleCase(module?.name ?? '')
      ])
    );
    const map = new Map();
    (authorizedMenus ?? []).forEach((menu) => {
      const route = menu?.frontendRoute;
      // First entry wins if a route is ever listed twice.
      if (!route || map.has(route)) return;
      map.set(route, {
        route,
        // Same fallback as the menu search's key. Unconfirmed which of the
        // two the permission rows carry - Quick access sends it as `menuId`.
        menuId: menu?.menuId ?? menu?.id ?? null,
        label: menuLabel(menu),
        moduleName: moduleNames.get(`${menu?.moduleId}`) || null
      });
    });
    return map;
  }, [authorizedMenus, moduleResponse]);

  const pages = useMemo(
    () => [...pagesByRoute.values()].sort(byModuleThenLabel),
    [pagesByRoute]
  );

  const getPage = useCallback(
    (route) => pagesByRoute.get(route) ?? null,
    [pagesByRoute]
  );

  const pagesByMenuId = useMemo(
    () =>
      new Map(
        [...pagesByRoute.values()]
          .filter((page) => page.menuId)
          .map((page) => [`${page.menuId}`, page])
      ),
    [pagesByRoute]
  );

  const getPageByMenuId = useCallback(
    (menuId) => (menuId ? (pagesByMenuId.get(`${menuId}`) ?? null) : null),
    [pagesByMenuId]
  );

  // `userLoading` already covers the menu-permission request (UserProvider
  // folds it in only when there is a role to fetch for), so this never sticks
  // on a disabled query.
  return { pages, getPage, getPageByMenuId, isLoading: !!userLoading };
};

export default usePageDirectory;
