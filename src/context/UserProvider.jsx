// --- third-party packages ---
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react';
import { useQuery } from '@tanstack/react-query';

// --- other modules ---
import { API } from '@accounting/api/endpoints';
import useGET from '@accounting/hooks/use-get.hook';
import { SYSTEM_SETUP_CONFIG } from '@accounting/systemSetup/systemSetupConfig';
import { RELEASED_VERSIONS_ROUTE } from '@accounting/utilities/pathName';
import { getActiveBranch, setActiveBranch } from '@/utilities/localStorage';

// --- local ---
import { USER_INFO_QUERY_KEY } from './userInfoQuery';
import useSyncAmountSeparator from './useSyncAmountSeparator';
import useSyncPdfCompany from './useSyncPdfCompany';

const UserContext = createContext();

// Read-only pages that - like /user-profile - open without a backend menu
// entry. Matched on the first path segment, as menu routes are.
// - System Health: the "setup incomplete" toast and the strict setup gates
//   link every user to it, unless systemSetupConfig.statusPage
//   .requiresMenuPermission says otherwise.
// - Released Versions: release notes read from git; nothing on it depends on
//   the user's role. Its /details and /status pages share the segment.
const MENU_FREE_ROUTES = new Set(
  [
    SYSTEM_SETUP_CONFIG.statusPage.requiresMenuPermission
      ? null
      : SYSTEM_SETUP_CONFIG.statusPage.path,
    RELEASED_VERSIONS_ROUTE
  ].filter(Boolean)
);

const UserProvider = ({ children }) => {
  const [activeBranch, setActiveBranchState] = useState(getActiveBranch());

  const {
    data: { data: userData = {} } = {},
    isLoading: userLoading = true,
    refetch: userRefetch
  } = useQuery(USER_INFO_QUERY_KEY, {
    retry: false,
    refetchOnWindowFocus: false,
    cacheTime: 0
  });

  useEffect(() => {
    if (userData?.userBranches?.length) {
      const branchFromData =
        userData.userBranches.find((b) => b?.isDefault) ??
        userData.userBranches[0];
      if (branchFromData && !activeBranch?.branchId) {
        setActiveBranch(branchFromData);
        setActiveBranchState(branchFromData);
      }
    }
  }, [userData?.userBranches, activeBranch?.branchId]);

  const {
    data: { data: authorizedMenus = [] } = {},
    isLoading: authorizedMenusLoading
  } = useQuery(
    ['/api/RoleWiseMenu/GetRoleWiseMenuPermission', activeBranch?.roleId],
    {
      enabled: !!activeBranch?.roleId && !!activeBranch?.branchId,
      retry: false,
      refetchOnWindowFocus: false,
      cacheTime: 0
    }
  );

  // GetCurrent, not GetAll: this runs on every page, and GetAll is gated to the
  // company-setup menu once role-wise API permission is on (Bug-160364) - every
  // other role would get a 403 popup on every page. GetCurrent's `data` is the
  // company object itself (same fields as one GetAll row), null before setup.
  const { data: companyRes, isLoading: companyLoading } = useGET(
    API.getCurrentCompany,
    {},
    !userLoading && Boolean(userData?.id) // enabled only after user resolves
  );
  const companyInfo = companyRes?.data ?? null;

  useSyncPdfCompany(companyInfo);

  useSyncAmountSeparator(!userLoading && Boolean(userData?.id));

  const authorizedRoutes = useMemo(
    () => new Set(authorizedMenus.map((item) => item.frontendRoute)),
    [authorizedMenus]
  );

  const authorizedRoutesMap = useMemo(
    () =>
      authorizedMenus.reduce((map, item) => {
        map[item.frontendRoute] = item;
        return map;
      }, {}),
    [authorizedMenus]
  );

  const isActionValidForUser = useCallback(
    (pathname) => {
      if (!pathname || pathname === '/' || pathname === '/user-profile') {
        return true;
      }

      const actionPath = pathname.split('/').find(Boolean);
      if (MENU_FREE_ROUTES.has(actionPath)) return true;
      return authorizedRoutes.has(actionPath);
    },
    [authorizedRoutes]
  );

  const getAuthorizedMenuByPath = useCallback(
    (pathname) => {
      if (!pathname || pathname === '/' || pathname === '/user-profile') {
        return null;
      }

      const actionPath = pathname.split('/').find(Boolean);
      return authorizedRoutesMap[actionPath] || null;
    },
    [authorizedRoutesMap]
  );

  const userContextValues = useMemo(
    () => ({
      userData,
      userLoading:
        userLoading ||
        (Boolean(activeBranch?.roleId) && authorizedMenusLoading),
      userFound: !userLoading && Boolean(userData?.id),
      requireUserPasswordUpdate:
        !userLoading && Boolean(userData?.requireUserPasswordUpdate),
      requireAuthenticatorSetup:
        !userLoading && Boolean(userData?.requireAuthenticatorSetup),
      userRefetch,
      isActionValidForUser,
      getAuthorizedMenuByPath,
      // Flat, global (all modules/submodules) menu list — already fetched
      // for permission checks above; exposed as-is so features that need a
      // cross-module view (e.g. the navbar's global menu search) don't need
      // a second fetch of the same data under a different query key.
      authorizedMenus,
      authorizedMenusLoading,
      companyInfo,
      companyLoading: Boolean(userData?.id) && companyLoading
    }),
    [
      userData,
      userLoading,
      authorizedMenusLoading,
      authorizedRoutes,
      authorizedRoutesMap,
      isActionValidForUser,
      getAuthorizedMenuByPath,
      authorizedMenus,
      companyInfo,
      companyLoading
    ]
  );

  return (
    <UserContext.Provider value={userContextValues}>
      {children}
    </UserContext.Provider>
  );
};

export const useUserContext = () => useContext(UserContext);

export default UserProvider;
