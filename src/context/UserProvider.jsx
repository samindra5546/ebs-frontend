import { useQuery } from '@tanstack/react-query';
import React, { createContext, useContext } from 'react';

const UserContext = createContext();

const UserProvider = ({ children }) => {
  const {
    data: { data: userData = {} } = {},
    isLoading: userLoading,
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
    [
      `/api/RoleWiseMenu/GetRoleWiseMenuPermission/${userData?.roleId}`,
      userData?.roleId
    ],

    {
      enabled: !!userData?.roleId
    }
  );

  const isActionValidForUser = (pathname) => {
    if (
      !pathname ||
      pathname === '/' ||
      pathname === '/change-password' ||
      !authorizedMenus?.length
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
    if (pathParts[0]) {
      const actionPath = pathParts[0];
      return authorizedMenus.find((item) => item.frontendRoute === actionPath);
    } else {
      return null;
    }
  };

  const userContextValues = {
    // states
    userData,
    userLoading: userLoading && authorizedMenusLoading,
    userFound: Boolean(!userLoading && !!userData?.id),
    isPasswordUpdatedByUser: Boolean(
      !userLoading && !!userData?.isPasswordUpdatedByUser
    ),

    // methods
    userRefetch,
    isActionValidForUser,
    getAuthorizedMenuByPath
  };

  return (
    <UserContext.Provider value={userContextValues}>
      {children}
    </UserContext.Provider>
  );
};

export const useUserContext = () => useContext(UserContext);

export default UserProvider;
