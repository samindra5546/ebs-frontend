import React, { createContext } from "react";
import useUserFetching from "../hooks/useUserFetching";
import { ClipLoader } from "react-spinners";
export const UserInfoContext = createContext();

const UserInfoProvider = ({ children }) => {
  const { user_data, user_error, user_loading } = useUserFetching();
  // loading state
  if (user_loading) {
    return <ClipLoader color="#36d7b7" size={20} />;
  }
  return (
    <UserInfoContext.Provider value={{ user_data, user_error, user_loading }}>
      {children}
    </UserInfoContext.Provider>
  );
};

export default UserInfoProvider;
