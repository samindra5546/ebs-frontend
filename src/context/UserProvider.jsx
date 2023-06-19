import { useQuery } from "@tanstack/react-query";
import React, { createContext, useContext } from "react";
import { toast } from "react-toastify";

const UserContext = createContext();

const UserProvider = ({ children }) => {
  const {
    data: { data: userData = {}, isSuccess = false } = {},
    isLoading: userLoading,
    refetch: userRefetch,
  } = useQuery([`/api/User/GetUserInfobyToken`], {
    retry: false,
    refetchOnWindowFocus: false,
    cacheTime: 0,
    onSuccess: (res) => {
      if (res.isSuccess) {
        // toast.success(res.message);
      } else {
        // toast.error(res.message);
      }
    },
    onError: (e) => {
      // toast.error("Something Worng!! Please contact with Administrator");
    },
  });

  const userContextValues = {
    // states
    userData,
    userLoading,
    userFound: Boolean(!userLoading && !!isSuccess),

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
