import { QueryClient, useMutation, useQuery } from '@tanstack/react-query';
import hotelBackEnd from './hotelAxiosInstance';
import mutationToaster from '../../tour/tour-api/tourMutationToaster';
import FileSaver from 'file-saver';

export const hotelQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnMount: true,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      queryFn: hotelBackEnd
    }
  }
});

export const useHotelQuery = (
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
      const { data } = await hotelBackEnd.get(apiEndPoint, {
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

export const useSearch = async ({
  queryKey,
  apiEndPoint,
  payload = {},
  options = {},
  axiosConfig = {}
}) => {

const methods = useQuery(
  Array.isArray(queryKey)
    ? [...queryKey, apiEndPoint]
    : [queryKey, apiEndPoint],
  async () => {
    const { data } = await hotelBackEnd.post(apiEndPoint, payload, axiosConfig);
    return data;
  },
  {
    ...options,
    enabled: options.enabled !== undefined ? options.enabled : true
  }
);

return { ...methods, isLoading: options.enabled ? methods.isLoading : false };
};


export const useHotelPost = (apiEndPoint, options = {}, config) =>
  useMutation(
    (payload) =>
      options?.isDisableToaster
        ? hotelBackEnd.post(apiEndPoint, payload, config)
        : mutationToaster(hotelBackEnd.post(apiEndPoint, payload, config)),
    {
      ...options,
      onSuccess: (res) => {
        hotelQueryClient.invalidateQueries(apiEndPoint);
        return options?.onSuccess(res);
      }
    }
  );

export const useHotelPut = (apiEndPoint, options, config = {}) =>
  useMutation(
    (payload) =>
      mutationToaster(hotelBackEnd.put(apiEndPoint, payload, config)),
    { ...options }
  );

export const useHotelPatch = (apiEndPoint, options, config = {}) =>
  useMutation(
    (payload) =>
      mutationToaster(hotelBackEnd.patch(apiEndPoint, payload, config)),
    { ...options }
  );

export const useHotelDelete = (apiEndPoint, options, config = {}) =>
  useMutation(
    (id) =>
      mutationToaster(hotelBackEnd.delete(`${apiEndPoint}/${id}`, config)),
    {
      ...options
    }
  );

export const useHotelSaveFile = (apiEndPoint, options = {}, config) =>
  useMutation(
    (payload) =>
      hotelBackEnd.post(apiEndPoint, payload, {
        ...config,
        responseType: 'blob'
      }),
    {
      ...options,
      onSuccess: async (res) => {
        const { data } = res;
        try {
          FileSaver.saveAs(data);
        } catch (error) {
          console.error('Error saving file:', error);
        }
      }
    }
  );
