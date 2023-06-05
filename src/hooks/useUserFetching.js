import { useQuery } from "@tanstack/react-query";
import { getAccessToken } from "../admin/helper/localStorage";
import { toast } from "react-toastify";

const useUserFetching = () => {
  const a_t = getAccessToken();
  //user_info_data fetching
  const {
    data: user_data = {},
    error: user_error,
    isLoading: user_loading,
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
      toast.error("Something Worng!! Please contact with Administrator");
    },
  });
  return { user_data, user_error, user_loading };
};

export default useUserFetching;
