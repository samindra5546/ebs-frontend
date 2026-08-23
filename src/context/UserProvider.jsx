import { useQuery } from '@tanstack/react-query';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react';
import { API } from '../accounting/api/endpoints';
import useGET from '../accounting/hooks/use-get.hook';
import { getActiveBranch, setActiveBranch } from '../utilities/localStorage';
import useSyncAmountSeparator from './useSyncAmountSeparator';
import useSyncPdfCompany from './useSyncPdfCompany';

const UserContext = createContext();

const UserProvider = ({ children }) => {
  const [activeBranch, setActiveBranchState] = useState(getActiveBranch());

  const {
    data: { data: userData = {} } = {},
    isLoading: userLoading = true,
    refetch: userRefetch
  } = useQuery(['/api/User/GetUserInfobyToken'], {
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

  const { data: companyRes, isLoading: companyLoading } = useGET(
    API.getallCompany,
    {},
    !userLoading && Boolean(userData?.id) // enabled only after user resolves
  );
  const companyInfo = companyRes?.data?.[0] ?? null;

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
