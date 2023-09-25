import { QueryClient } from "@tanstack/react-query";
import { ON_PRODUCTION } from "../../constants/envVariables";
import accountingAxiosInstance from "./accountingAxiosInstance";

const defaultQueryFn = async ({ queryKey, signal }) => {
  const { data } = await accountingAxiosInstance(`${queryKey[0]}`, { signal });
  return data;
};

const accountingQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnMount: true,
      refetchOnWindowFocus: ON_PRODUCTION,
      refetchOnReconnect: ON_PRODUCTION,
      queryFn: defaultQueryFn,
    },
  },
});

export default accountingQueryClient;
