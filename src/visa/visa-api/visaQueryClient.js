import { QueryClient, useMutation, useQuery } from '@tanstack/react-query';
import FileSaver from 'file-saver';
import visaMutationToaster from './visaMutationToaster';
import visaBackEnd from './visaAxiosInstance';

export const visaQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnMount: true,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      queryFn: visaBackEnd
    }
  }
});

export const useVisaQuery = (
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
      const { data } = await visaBackEnd.get(apiEndPoint, {
        params: queryParam
      });
      return data;
    },

    {
      ...options
    }
  );
};

export const useVisaPost = (apiEndPoint, options = {}, config) =>
  useMutation(
    (payload) =>
      options?.isDisableToaster
        ? visaBackEnd.post(apiEndPoint, payload, config)
        : visaMutationToaster(visaBackEnd.post(apiEndPoint, payload, config)),
    {
      ...options,
      onSuccess: (res) => {
        visaQueryClient.invalidateQueries(apiEndPoint);
        return options?.onSuccess(res);
      }
    }
  );

export const useVisaPut = (apiEndPoint, options, config = {}) =>
  useMutation(
    (payload) =>
      visaMutationToaster(visaBackEnd.put(apiEndPoint, payload, config)),
    {
      ...options,
      onSuccess: (res) => {
        visaQueryClient.invalidateQueries({
          queryKey: apiEndPoint,
          exact: false
        });
        return options?.onSuccess(res);
      }
    }
  );

export const useVisaPatch = (apiEndPoint, options, config = {}) =>
  useMutation(
    (payload) =>
      visaMutationToaster(visaBackEnd.patch(apiEndPoint, payload, config)),
    {
      ...options,
      onSuccess: (res) => {
        visaQueryClient.invalidateQueries({
          queryKey: apiEndPoint,
          exact: false
        });
        return options?.onSuccess(res);
      }
    }
  );

export const useVisaDelete = (apiEndPoint, options, config = {}) =>
  useMutation(
    (id) =>
      visaMutationToaster(visaBackEnd.delete(`${apiEndPoint}/${id}`, config)),
    {
      ...options,
      onSuccess: (res) => {
        visaQueryClient.invalidateQueries({
          queryKey: apiEndPoint,
          exact: false
        });
        return options?.onSuccess(res);
      }
    }
  );

export const useVisaPostFile = (apiEndPoint, options = {}, config) =>
  useMutation(
    (payload) =>
      visaBackEnd.post(apiEndPoint, payload, {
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

