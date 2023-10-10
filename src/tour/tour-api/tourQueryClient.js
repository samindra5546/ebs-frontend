import { QueryClient, useMutation, useQuery } from "@tanstack/react-query";
import tourBackEnd from "./tourAxiosInstance";
import mutationToaster from "../../utils/mutationToaster";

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

export const useTourPost = (queryKey, apiEndPoint, payload, options = {}) =>
  useMutation(queryKey, () =>
    mutationToaster(tourBackEnd.post(apiEndPoint, payload, options)),
  );

export const useTourPut = (queryKey, apiEndPoint, payload, options = {}) =>
  useMutation(queryKey, () =>
    mutationToaster(tourBackEnd.put(apiEndPoint, payload, options)),
  );

export const useTourPatch = (queryKey, apiEndPoint, payload, options = {}) =>
  useMutation(queryKey, () =>
    mutationToaster(tourBackEnd.patch(apiEndPoint, payload, options)),
  );

export const useTourDelete = (queryKey, apiEndPoint, options = {}) =>
  useMutation(queryKey, () =>
    mutationToaster(tourBackEnd.delete(apiEndPoint, options)),
  );

export default tourQueryClient;
