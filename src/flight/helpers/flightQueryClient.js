import { QueryClient } from "@tanstack/react-query";
import { ON_PRODUCTION } from "../../constants/envVariables";
import flightAPI from "./flightAPI";

const defaultQueryFn = async ({ queryKey }) => {
  const { data } = await flightAPI(`${queryKey[0]}`);
  return data;
};

const flightQueryClient = new QueryClient({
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

export default flightQueryClient;
