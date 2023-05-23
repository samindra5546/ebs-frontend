import { useQuery } from "@tanstack/react-query";
import React from "react";
import { getAccessToken } from "../admin/helper/localStorage";

const useUserFetching = () => {
  const a_t = getAccessToken();
  //user_info_data fetching
  const {
    data: user_data = {},
    error: user_error,
    isLoading: user_loading,
  } = useQuery([`/api/User/GetUserInfobyToken?token=${a_t}`], {
    retry: false,
    refetchOnWindowFocus: false,
    cacheTime: 0,
  });
  return { user_data, user_error, user_loading };
};

export default useUserFetching;
