import { useQuery } from "@tanstack/react-query";
import React, { createContext, useContext } from "react";

const UserContext = createContext();

const UserProvider = ({ children }) => {
  const {
    data: { data: userData = {} } = {},
    isLoading: userLoading,
    refetch: userRefetch,
  } = useQuery([`/api/User/GetUserInfobyToken`], {
    retry: false,
    refetchOnWindowFocus: false,
    cacheTime: 0,
    onSuccess: (res) => {},
    onError: (e) => {
      // toast.error(e.message);
    },
  });

  const userContextValues = {
    // states
    userData,
    userLoading,
    userFound: Boolean(!userLoading && !!userData?.id),
    passwordChangeRequired: Boolean(
      !userLoading && !!userData?.passwordChangeRequired
    ),

    // methods
    userRefetch,
  };

  return (
    <UserContext.Provider value={userContextValues}>
      {children}
    </UserContext.Provider>
  );
};

export const useUserContext = () => useContext(UserContext);

export default UserProvider;
