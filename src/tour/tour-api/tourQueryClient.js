import { QueryClient, useMutation, useQuery } from '@tanstack/react-query';
import tourBackEnd from './tourAxiosInstance';
import mutationToaster from '../../utils/mutationToaster';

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
      refetchOnMount: false,
      refetchOnReconnect: true,
      queryFn: defaultQueryFn,
    },
  },
});

export const useTourQuery = (queryKey, apiEndPoint, 
  // options = {}, 
  // transformData = () => {}
  ) =>
  useQuery(
    [queryKey],
    async () => {
      const { data } = await tourBackEnd.get(apiEndPoint);
      return data;
    },

    {
      // ...options,
      // select: transformData,
      // refetchOnMount: false,
      // refetchOnReconnect: false,
      // refetchOnWindowFocus: false,
    },
  );

export const useTourPost = (queryKey, apiEndPoint, payload, options = {}, { onSuccess, onError }) =>
  useMutation(queryKey, () => mutationToaster(tourBackEnd.post(apiEndPoint, payload, options)), { onSuccess, onError });

export const useTourPut = (queryKey, apiEndPoint, payload, options = {}, { onSuccess, onError }) =>
  useMutation(queryKey, () => mutationToaster(tourBackEnd.put(apiEndPoint, payload, options)), { onSuccess, onError });

export const useTourPatch = (queryKey, apiEndPoint, payload, options = {}, { onSuccess, onError }) =>
  useMutation(queryKey, () => mutationToaster(tourBackEnd.patch(apiEndPoint, payload, options)), {
    onSuccess,
    onError,
  });

export const useTourDelete = (queryKey, apiEndPoint, options = {}, { onSuccess, onError }) =>
  useMutation(queryKey, () => mutationToaster(tourBackEnd.delete(apiEndPoint, options)), { onSuccess, onError });

export default tourQueryClient;
