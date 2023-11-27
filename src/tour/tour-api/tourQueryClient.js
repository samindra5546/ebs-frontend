import { useMutation, useQuery } from '@tanstack/react-query';
import tourBackEnd from './tourAxiosInstance';
import mutationToaster from '../../tour/tour-api/tourMutationToaster';
import FileSaver from 'file-saver';
import objToQueryParam from '$tour/tour-utils/object-to-query-param';

export const useTourQuery = (
  queryKey,
  apiEndPoint,
  options = {},
  queryParam = {}
) => {
  const queries = objToQueryParam(queryParam);
  const api = !queries
    ? apiEndPoint
    : apiEndPoint?.includes('?')
    ? apiEndPoint + queries
    : `${apiEndPoint}?${queries}`;
  return useQuery(
    [queryKey],
    async () => {
      const { data } = await tourBackEnd.get(api);
      return data;
    },

    {
      ...options,
      refetchOnMount: true,
      refetchOnReconnect: false,
      refetchOnWindowFocus: false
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
      mutationToaster(tourBackEnd.post(apiEndPoint, payload, config)),
    { ...options }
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

