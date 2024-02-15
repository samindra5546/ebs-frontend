import { useQuery } from '@tanstack/react-query';
import React, { createContext, useContext } from 'react';
import flightAPI from '../flight/helpers/flightAPI';

const UserContext = createContext();

const UserProvider = ({ children }) => {
  const {
    data: { data: { data: userData = {} } = {} } = {},
    isLoading: userLoading,
    refetch: userRefetch
  } = useQuery(['userInfo'], () => flightAPI('/api/User/GetUserInfobyToken'), {
    retry: false,
    refetchOnWindowFocus: false,
    cacheTime: 0
  });

  const {
    data: { data: { data: authorizedMenus = [] } = {} } = {},
    isLoading: authorizedMenusLoading
  } = useQuery(
    ['userRole', userData?.roleId],
    () =>
      flightAPI(
        `/api/RoleWiseMenu/GetRoleWiseMenuPermission/${userData?.roleId}`
      ),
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
      return authorizedMenus.some((item) => item.action === actionPath);
    } else {
      return true;
    }
  };

  const getAuthorizedMenuByPath = (pathname) => {
    const pathParts = pathname.split('/').filter(Boolean);
    if (pathParts[0]) {
      const actionPath = pathParts[0];
      return authorizedMenus.find((item) => item.action === actionPath);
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
