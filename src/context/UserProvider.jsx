import { useQuery } from "@tanstack/react-query";
import React, { createContext, useContext } from "react";
import flightAPI from "../flight/helpers/flightAPI";

const UserContext = createContext();

const UserProvider = ({ children }) => {
  const {
    data: { data: { data: userData = {} } = {} } = {},
    isLoading: userLoading,
    refetch: userRefetch,
  } = useQuery(["userInfo"], () => flightAPI("/api/User/GetUserInfobyToken"), {
    retry: false,
    refetchOnWindowFocus: false,
    cacheTime: 0,
  });

  const userContextValues = {
    // states
    userData,
    userLoading,
    userFound: Boolean(!userLoading && !!userData?.id),
    isPasswordUpdatedByUser: Boolean(
      !userLoading && !!userData?.isPasswordUpdatedByUser,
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
