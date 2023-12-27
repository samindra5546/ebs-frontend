import { useMutation, useQuery, QueryClient } from '@tanstack/react-query';
import tourBackEnd from './tourAxiosInstance';
import mutationToaster from '../../tour/tour-api/tourMutationToaster';
import FileSaver from 'file-saver';

export const tourQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnMount: true,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      queryFn: tourBackEnd
    }
  }
});

export const useTourQuery = (
  queryKey,
  apiEndPoint,
  options = {},
  queryParam = {}
) => {
  return useQuery(
    Array.isArray(queryKey)
      ? [...queryKey, apiEndPoint]
      : [queryKey, apiEndPoint],
    async () => {
      const { data } = await tourBackEnd.get(apiEndPoint, {
        params: queryParam
      });
      return data;
    },

    {
      ...options
    }
  );
};
/* The `config` parameter is an optional
parameter that can be passed to the
`useTourPost`, `useTourPut`, `useTourPatch`,
and `useTourDelete` hooks. It allows you to
customize the configuration options for the
HTTP request made by the corresponding
mutation function. */

export const useTourPost = (apiEndPoint, options = {}, config) =>
  useMutation(
    (payload) =>
      options?.isDisableToaster
        ? tourBackEnd.post(apiEndPoint, payload, config)
        : mutationToaster(tourBackEnd.post(apiEndPoint, payload, config)),
    {
      ...options,
      onSuccess: (res) => {
        tourQueryClient.invalidateQueries(apiEndPoint);
        return options?.onSuccess(res);
      }
    }
  );

export const useTourPut = (apiEndPoint, options, config = {}) =>
  useMutation(
    (payload) => mutationToaster(tourBackEnd.put(apiEndPoint, payload, config)),
    { ...options }
  );

export const useTourPatch = (apiEndPoint, options, config = {}) =>
  useMutation(
    (payload) =>
      mutationToaster(tourBackEnd.patch(apiEndPoint, payload, config)),
    { ...options }
  );

export const useTourDelete = (apiEndPoint, options, config = {}) =>
  useMutation(
    (id) => mutationToaster(tourBackEnd.delete(`${apiEndPoint}/${id}`, config)),
    {
      ...options
    }
  );

export const useTourPostFile = (apiEndPoint, options = {}, config) =>
  useMutation(
    (payload) =>
      tourBackEnd.post(apiEndPoint, payload, {
        ...config,
        responseType: 'blob'
      }),
    {
      ...options,
      onSuccess: async (res) => {
        const { data, headers } = res;
        try {
          FileSaver.saveAs(data);
        } catch (error) {
          console.error('Error saving file:', error);
        }
      }
    }
  );
