import { useQuery } from '@tanstack/react-query';
import React, { createContext, useCallback, useContext, useMemo } from 'react';

const UserContext = createContext();

const UserProvider = ({ children }) => {
  const {
    data: { data: userData = {} } = {},
    isLoading: userLoading = true,
    refetch: userRefetch
  } = useQuery(['/api/User/GetUserInfobyToken'], {
    retry: false,
    refetchOnWindowFocus: false,
    cacheTime: 0
  });

  const {
    data: { data: authorizedMenus = [] } = {},
    isLoading: authorizedMenusLoading
  } = useQuery(
    ['/api/RoleWiseMenu/GetRoleWiseMenuPermission', userData?.roleId],
    {
      enabled: Boolean(userData?.roleId),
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
      if (!pathname || pathname === '/' || pathname === '/change-password') {
        return true;
      }

      const actionPath = pathname.split('/').find(Boolean);
      return authorizedRoutes.has(actionPath);
    },
    [authorizedRoutes]
  );

  const getAuthorizedMenuByPath = useCallback(
    (pathname) => {
      if (!pathname || pathname === '/' || pathname === '/change-password') {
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
