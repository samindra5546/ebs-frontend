import { useMutation, useQuery } from '@tanstack/react-query';
import tourBackEnd from './tourAxiosInstance';
import mutationToaster from '../../utils/mutationToaster';

export const useTourQuery = (
  queryKey,
  apiEndPoint,
  options = {},
  transformResponse = () => {},
  { onSuccess, onError },
) =>
  useQuery(
    [queryKey],
    async () => {
      const { data } = await tourBackEnd.get(apiEndPoint);
      return data;
    },

    {
      ...options,
      onSuccess,
      onError,
      select: transformResponse,
      refetchOnMount: false,
      refetchOnReconnect: false,
      refetchOnWindowFocus: false,
    },
  );

export const useTourPost = (queryKey, apiEndPoint, config = {}, { onSuccess, onError }) =>
  useMutation({
    queryKey,
    queryFn: (payload) => mutationToaster(tourBackEnd.post(apiEndPoint, payload, config)),
    onSuccess,
    onError,
  });

export const useTourPut = (queryKey, apiEndPoint, config = {}, { onSuccess, onError }) =>
  useMutation({
    queryKey,
    queryFn: (payload) => mutationToaster(tourBackEnd.put(apiEndPoint, payload, config)),
    onSuccess,
    onError,
  });

export const useTourPatch = (queryKey, apiEndPoint, config = {}, { onSuccess, onError }) =>
  useMutation({
    queryKey,
    queryFn: (payload) => mutationToaster(tourBackEnd.patch(apiEndPoint, payload, config)),
    onSuccess,
    onError,
  });

export const useTourDelete = (queryKey, apiEndPoint, config = {}, { onSuccess, onError }) =>
  useMutation({
    queryKey,
    queryFn: () => mutationToaster(tourBackEnd.delete(apiEndPoint, config)),
    onSuccess,
    onError,
  });
