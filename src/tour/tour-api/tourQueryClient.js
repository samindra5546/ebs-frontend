import { QueryClient, useQuery } from "@tanstack/react-query";
import tourBackEnd from "./tourAxiosInstance";

// this is default query function that will receive the query key
const defaultQueryFn = async ({ queryKey }) => {
  const { data } = await tourBackEnd(`${queryKey[0]}`);
  return data;
};

const tourQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
      refetchOnMount: true,
      refetchOnReconnect: true,
      queryFn: defaultQueryFn,
    },
  },
});

export const useTourQuery = (queryKey, apiEndPoint, options = {}) =>
  useQuery(
    [queryKey],
    async () => {
      const { data } = await tourBackEnd.get(apiEndPoint);
      return data;
    },
    { ...options, refetchOnMount: false },
  );

export default tourQueryClient;
