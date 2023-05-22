import React, { createContext } from "react";
import useUserFetching from "../hooks/useUserFetching";
export const UserInfoContext = createContext();

const UserInfoProvider = ({ children }) => {
  const { user_data, user_error, user_loading } = useUserFetching();
  return (
    <UserInfoContext.Provider value={{ user_data, user_error, user_loading }}>
      {children}
    </UserInfoContext.Provider>
  );
};

export default UserInfoProvider;
