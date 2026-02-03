import { useQuery, useQueryClient } from '@tanstack/react-query';
import React, { createContext, useCallback, useContext, useMemo } from 'react';
import accountingAxiosInstance from '../accounting/utils/accountingAxiosInstance';
import { getActiveBranch, setActiveBranch } from '../utilities/localStorage';

const UserContext = createContext();

const UserProvider = ({ children }) => {
  const queryClient = useQueryClient();

  const {
    data: { data: userData = {} } = {},
    isLoading: userLoading = true,
    refetch: userRefetch
  } = useQuery(['/api/User/GetUserInfobyToken'], {
    retry: false,
    refetchOnWindowFocus: false,
    cacheTime: 0
  });

  const userBranchEndPoint = `/api/UserBranch/DropdownForUserBranch`;

  const { data: branchResponse } = useQuery([userBranchEndPoint], {
    enabled: Boolean(userData?.id),
    queryFn: () =>
      accountingAxiosInstance.get(
        `${userBranchEndPoint}?userId=${userData?.id}`
      ),
    onSuccess: ({ data }) => {
      const branches = data?.data ?? [];
      const activeBranch = branches?.find((b) => b?.isDefault) ?? branches[0];

      if (activeBranch) setActiveBranch(activeBranch);
    }
  });

  const branch = getActiveBranch();

  const {
    data: { data: authorizedMenus = [] } = {},
    isLoading: authorizedMenusLoading
  } = useQuery(
    ['/api/RoleWiseMenu/GetRoleWiseMenuPermission', userData?.roleId],
    {
      enabled: Boolean(userData?.roleId) && Boolean(branch?.branchId),
      retry: false,
      refetchOnWindowFocus: false,
      cacheTime: 0
    }
  );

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
        userLoading || (Boolean(userData?.roleId) && authorizedMenusLoading),
      userFound: !userLoading && Boolean(userData?.id),
      requireUserPasswordUpdate:
        !userLoading && Boolean(userData?.requireUserPasswordUpdate),
      requireAuthenticatorSetup:
        !userLoading && Boolean(userData?.requireAuthenticatorSetup),
      userRefetch,
      isActionValidForUser,
      getAuthorizedMenuByPath
    }),
    [
      userData,
      userLoading,
      authorizedMenusLoading,
      authorizedRoutes,
      authorizedRoutesMap,
      isActionValidForUser,
      getAuthorizedMenuByPath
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
