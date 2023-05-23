import React, { createContext } from "react";
import useUserFetching from "../hooks/useUserFetching";
import { HashLoader } from "react-spinners";
import CustomLoading from "../admin/Components/SharedLayouts/CustomLoading";
export const UserInfoContext = createContext();

const UserInfoProvider = ({ children }) => {
  const { user_data, user_error, user_loading } = useUserFetching();
  // loading state
  if (user_loading) {
    return CustomLoading(user_loading);
  }
  return (
    <UserInfoContext.Provider value={{ user_data, user_error, user_loading }}>
      {children}
    </UserInfoContext.Provider>
  );
};

export default UserInfoProvider;
