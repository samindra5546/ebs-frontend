import { useMutation, useQuery } from '@tanstack/react-query';
import FileSaver from 'file-saver';
import { useContext } from 'react';
import { ModuleContext } from '../contexts/ModuleContext';
import { createAxiosInstance } from './AxiosInstance';
import MutationToaster from './MutationToaster';

export const useGetQuery = (
  queryKey,
  apiEndPoint,
  options = {},
  queryParam = {}
) => {
  const ctx = useContext(ModuleContext);
  if (!ctx.baseURL) return;
  let server = createAxiosInstance(ctx.baseURL);

  return useQuery(
    Array.isArray(queryKey)
      ? [...queryKey, apiEndPoint]
      : [queryKey, apiEndPoint],
    async () => {
      const { data } = await server.get(apiEndPoint, {
        params: queryParam
      });
      return data;
    },

    {
      ...options
    }
  );
};

export const usePostMutation = (apiEndPoint, options = {}, ...config) => {
  const ctx = useContext(ModuleContext);
  if (!ctx.baseURL) return;
  const server = createAxiosInstance(ctx.basePath);

  return useMutation(
    (payload) =>
      options?.isDisableToaster
        ? server.post(apiEndPoint, payload, config)
        : MutationToaster(server.post(apiEndPoint, payload, config)),
    {
      ...options
    }
  );
};

export const usePutMutation = (apiEndPoint, options, ...config) => {
  const ctx = useContext(ModuleContext);
  if (!ctx.baseURL) return;
  const server = createAxiosInstance(ctx.basePath);
  return useMutation(
    (payload) => MutationToaster(server.put(apiEndPoint, payload, config)),
    { ...options }
  );
};

export const usePatchMutation = (apiEndPoint, options, ...config) => {
  const ctx = useContext(ModuleContext);
  if (!ctx.baseURL) return;
  const server = createAxiosInstance(ctx.basePath);

  return useMutation(
    (payload) => MutationToaster(server.patch(apiEndPoint, payload, config)),
    { ...options }
  );
};

export const useDeleteMutation = (apiEndPoint, options, config = {}) => {
  const ctx = useContext(ModuleContext);
  if (!ctx.baseURL) return;
  const server = createAxiosInstance(ctx.basePath);

  return useMutation(
    (id) => MutationToaster(server.delete(`${apiEndPoint}/${id}`, config)),
    {
      ...options
    }
  );
};

export const usePostFileMutation = (apiEndPoint, options = {}, config) => {
  const ctx = useContext(ModuleContext);
  if (!ctx.baseURL) return;
  const server = createAxiosInstance(ctx.basePath);

  return useMutation(
    (payload) =>
      server.post(apiEndPoint, payload, {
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
};

