import { useQuery } from '@tanstack/react-query';
import React, { createContext, useContext, useMemo } from 'react';

const UserContext = createContext();

const UserProvider = ({ children }) => {
  const {
    data: userResponse,
    isLoading: userLoading,
    refetch: userRefetch
  } = useQuery(['/api/User/GetUserInfobyToken'], {
    retry: false,
    refetchOnWindowFocus: false,
    cacheTime: 0
  });

  const userData = userResponse?.data ?? {};

  const { data: authorizedMenusResponse, isLoading: authorizedMenusLoading } =
    useQuery(
      ['/api/RoleWiseMenu/GetRoleWiseMenuPermission', userData?.roleId],
      {
        enabled: Boolean(userData?.roleId)
      }
    );

  const authorizedMenus = authorizedMenusResponse?.data ?? [];

  const isActionValidForUser = (pathname) => {
    if (
      !pathname ||
      pathname === '/' ||
      pathname === '/change-password' ||
      !authorizedMenus.length
    ) {
      return true;
    }

    const pathParts = pathname.split('/').filter(Boolean);
    if (pathParts.length > 0) {
      const actionPath = pathParts[0];
      return authorizedMenus.some((item) => item.frontendRoute === actionPath);
    } else {
      return true;
    }
  };

  const getAuthorizedMenuByPath = (pathname) => {
    const pathParts = pathname.split('/').filter(Boolean);
    if (pathParts.length > 0) {
      const actionPath = pathParts[0];
      return (
        authorizedMenus.find((item) => item.frontendRoute === actionPath) ||
        null
      );
    } else {
      return null;
    }
  };

  const userContextValues = useMemo(
    () => ({
      userData,
      userLoading:
        userLoading || (!!userData?.roleId && authorizedMenusLoading),
      userFound: Boolean(!userLoading && userData?.id),
      isPasswordUpdatedByUser: Boolean(
        !userLoading && userData?.isPasswordUpdatedByUser
      ),
      userRefetch,
      isActionValidForUser,
      getAuthorizedMenuByPath
    }),
    [userData, userLoading, authorizedMenusLoading, authorizedMenus]
  );

  return (
    <UserContext.Provider value={userContextValues}>
      {children}
    </UserContext.Provider>
  );
};

export const useUserContext = () => useContext(UserContext);

export default UserProvider;
