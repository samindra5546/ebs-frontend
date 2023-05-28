import { useContext } from "react";
import { UserInfoContext } from "../context/UserInfoProvider";

const useUser = () => {
  return useContext(UserInfoContext);
};

export default useUser;
