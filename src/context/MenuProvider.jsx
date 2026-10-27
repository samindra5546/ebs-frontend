// --- third-party packages ---
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'react-router-dom';

// --- other modules ---
import useTrackRecentPage from '@/common/pages/Home/useTrackRecentPage';
import {
  getActiveBranch,
  getLocalActiveMenu,
  getLocalModuleId,
  getLocalSubmoduleId,
  setLocalActiveMenu,
  setLocalModuleId,
  setLocalSubmoduleId
} from '@/utilities/localStorage';

// --- local ---
import { useUserContext } from './UserProvider';

const MenuContext = createContext();

const MenuProvider = ({ children }) => {
  const branch = getActiveBranch();

  const [selectedModuleId, setSelectedModuleId] = useState(getLocalModuleId());
  const [selectedSubmoduleId, setSelectedSubmoduleId] = useState(
    getLocalSubmoduleId()
  );
  const [selectedRootMenuId, setSelectedRootMenuId] =
    useState(getLocalActiveMenu());

  const parsedModuleId = selectedModuleId;
  const parsedSubmoduleId = selectedSubmoduleId;
  const parsedRootMenuId = selectedRootMenuId;

  const { pathname } = useLocation();
  const { getAuthorizedMenuByPath } = useUserContext();
  const authorizedMenu = getAuthorizedMenuByPath(pathname ?? '');

  const authorizedMenuModuleId = `${authorizedMenu?.moduleId ?? ''}`;
  const authorizedMenuSubmoduleId = `${authorizedMenu?.submoduleId ?? ''}`;

  // Only the current path's own leading route segment - used below to find
  // which top-level sidebar branch should expand, at any nesting depth.
  const activeMenuRoute = pathname?.split('/')?.find(Boolean) ?? '';

  // A leaf's own `authorizedMenu.parentId` only ever names its IMMEDIATE
  // parent - correct for today's 2-level tree (where that immediate parent
  // IS the root), but not once a menu nests 3+ levels deep: the immediate
  // parent is then itself a non-root branch, absent from the top-level
  // `menuData` array, so matching against it directly always misses and
  // silently falls back to menuData[0] instead of the true ancestor. Search
  // the actual (fully nested) menuData tree for whichever top-level branch
  // contains a node matching the current route, at any depth, instead.
  const containsRoute = (targetRoute, nodes = []) =>
    nodes.some(
      (node) =>
        node?.frontendRoute === targetRoute ||
        (node?.children?.length && containsRoute(targetRoute, node.children))
    );

  const findRootIdForRoute = (targetRoute, nodes = []) =>
    nodes.find(
      (node) =>
        node?.frontendRoute === targetRoute ||
        (node?.children?.length && containsRoute(targetRoute, node.children))
    )?.id;

  useEffect(() => {
    setLocalModuleId(parsedModuleId);
  }, [parsedModuleId]);

  useEffect(() => {
    setLocalSubmoduleId(parsedSubmoduleId);
  }, [parsedSubmoduleId]);

  useEffect(() => {
    setLocalActiveMenu(parsedRootMenuId);
  }, [parsedRootMenuId]);

  // Get module data by user
  const { data: moduleResponse, isLoading: moduleLoading } = useQuery(
    ['/api/Module/DropdownForUserWiseModules'],
    {
      enabled: !!branch?.branchId,
      cacheTime: 0,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      refetchOnMount: true
    }
  );

  const moduleData = moduleResponse?.data || [];

  useEffect(() => {
    if (moduleData.length) {
      const moduleForLookup = authorizedMenuModuleId || getLocalModuleId();
      const foundModule = moduleData.some(
        ({ id = '' }) => `${id}` === `${moduleForLookup}`
      );
      setSelectedModuleId(foundModule ? moduleForLookup : moduleData[0]?.id);
    }
  }, [authorizedMenuModuleId, moduleData]);

  // Get submodule data by module id
  const { data: submoduleResponse, isLoading: submoduleLoading } = useQuery(
    [`/api/Submodule/DropdownForSubmodulesByUserAndModuleId/${parsedModuleId}`],
    {
      enabled: !!parsedModuleId,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false
    }
  );

  const submoduleData = submoduleResponse?.data || [];

  useEffect(() => {
    if (submoduleData.length) {
      const submoduleForLookup =
        authorizedMenuSubmoduleId || getLocalSubmoduleId();
      const foundSubmodule = submoduleData.some(
        ({ id = '' }) => `${id}` === `${submoduleForLookup}`
      );
      setSelectedSubmoduleId(
        foundSubmodule ? submoduleForLookup : submoduleData[0]?.id
      );
    }
  }, [submoduleData, authorizedMenuSubmoduleId]);

  // Get menu data by submodule id
  const { data: menuResponse, isLoading: menuLoading } = useQuery(
    [`/api/Menu/GetUserWiseMenu?SubmoduleId=${parsedSubmoduleId}`],
    {
      enabled: !!parsedSubmoduleId && !!branch?.branchId,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false
    }
  );

  const menuData = menuResponse?.data || [];

  // Feeds the landing page's Recently visited list. Given the query's own
  // array, not `menuData` - that `|| []` is a new array every render.
  useTrackRecentPage(menuResponse?.data);

  useEffect(() => {
    if (!menuData.length) return;

    // At the dashboard root, always leave nothing selected — regardless of
    // any previously stored/authorized menu — so the static Dashboard entry
    // reads as the active one instead of restoring or force-highlighting a
    // dynamic menu item.
    if (pathname === '/') {
      setSelectedRootMenuId('');
      return;
    }

    const rootIdForRoute = findRootIdForRoute(activeMenuRoute, menuData);
    const menuForLookup = rootIdForRoute || getLocalActiveMenu();
    const foundMenu = menuData.some(
      ({ id = '' }) => `${id}` === `${menuForLookup}`
    );
    setSelectedRootMenuId(foundMenu ? menuForLookup : menuData[0]?.id);
  }, [menuData, activeMenuRoute, pathname]);

  const menuContextValues = useMemo(
    () => ({
      moduleData,
      moduleLoading,
      submoduleData,
      submoduleLoading,
      menuData,
      menuLoading,
      selectedModuleId: parsedModuleId,
      selectedSubmoduleId: parsedSubmoduleId,
      selectedRootMenuId: parsedRootMenuId,
      setSelectedModuleId,
      setSelectedSubmoduleId,
      setSelectedRootMenuId
    }),
    [
      moduleData,
      moduleLoading,
      submoduleData,
      submoduleLoading,
      menuData,
      menuLoading,
      parsedModuleId,
      parsedSubmoduleId,
      parsedRootMenuId
    ]
  );

  return (
    <MenuContext.Provider value={menuContextValues}>
      {children}
    </MenuContext.Provider>
  );
};

export const useMenuContext = () => useContext(MenuContext);

export default MenuProvider;
