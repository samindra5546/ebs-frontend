import { useMutation, useQuery } from '@tanstack/react-query';
import FileSaver from 'file-saver';
import { useApiContext } from '../contexts/ApiClientContext';
import MutationToaster from './MutationToaster';

const queryDefault = {
  data: undefined,
  dataUpdatedAt: undefined,
  error: undefined,
  errorUpdatedAt: undefined,
  failureCount: undefined,
  failureReason: undefined,
  fetchStatus: undefined,
  isError: false,
  isFetched: false,
  isFetchedAfterMount: false,
  isFetching: false,
  isInitialLoading: false,
  isLoading: false,
  isLoadingError: false,
  isPaused: false,
  isPending: false,
  isPlaceholderData: false,
  isRefetchError: false,
  isRefetching: false,
  isStale: false,
  isSuccess: false,
  refetch: () => {
    throw Error('Query function not created!');
  },
  status: undefined
};
const mutationDefault = {
  data: undefined,
  error: undefined,
  isError: false,
  isIdle: false,
  isPending: false,
  isPaused: false,
  isSuccess: false,
  failureCount: undefined,
  failureReason: undefined,
  mutate: (data) => {
    throw Error('Mutation function not created!');
  },
  mutateAsync: async (data) => {
    throw Error('Mutation function not created!');
  },
  reset: () => {},
  status: undefined,
  submittedAt: undefined,
  variables: undefined
};

export const useGetQuery = (
  queryKey,
  apiEndPoint,
  options = {},
  queryParam = {},
  config= {},
) => {
  const backend = useApiContext();
  return useQuery(
    Array.isArray(queryKey)
      ? [...queryKey, apiEndPoint]
      : [queryKey, apiEndPoint],
    async () => {
      const { data = {} } = await backend.axiosInstance.get(apiEndPoint, {
        ...config,
        params: queryParam
      });
      return data;
    },

    {
      ...options
    }
  );
};

export const usePostMutation = (apiEndPoint, options = {}, config) => {
  const backend = useApiContext();

  return useMutation(
    (payload) => {
      return options?.isDisableToaster
        ? backend.axiosInstance.post(apiEndPoint, payload, config)
        : MutationToaster(
            backend.axiosInstance.post(apiEndPoint, payload, config)
          );
    },
    {
      ...options
    }
  );
};

export const usePutMutation = (apiEndPoint, options, config) => {
  const backend = useApiContext();

  return useMutation(
    ({ id, ...rest }) => {
      return options?.isDisableToaster
        ? backend.axiosInstance.put(
            id ? `${apiEndPoint}/${id}` : apiEndPoint,
            rest,
            config
          )
        : MutationToaster(
            backend.axiosInstance.put(
              id ? `${apiEndPoint}/${id}` : apiEndPoint,
              rest,
              config
            )
          );
    },
    { ...options }
  );
};

export const usePutFormData = ({ apiEndPoint, options, config }) => {
  const backend = useApiContext();

  return useMutation(
    (payload) => {
      return MutationToaster(
        backend.axiosInstance.put(apiEndPoint, payload, config)
      );
    },
    { ...options }
  );
};

export const usePatchMutation = (apiEndPoint, options, ...config) => {
  const backend = useApiContext();

  return useMutation(
    ({ id, ...payload }) =>
      MutationToaster(
        backend.axiosInstance.patch(
          id ? `${apiEndPoint}/${id}` : apiEndPoint,
          payload,
          config
        )
      ),
    { ...options }
  );
};

export const useDeleteMutation = (apiEndPoint, options, config = {}) => {
  const backend = useApiContext();

  return useMutation(
    (id) => backend.axiosInstance.delete(`${apiEndPoint}/${id}`, config),
    {
      ...options
    }
  );
};

export const usePostFileMutation = (apiEndPoint, options = {}, config) => {
  const backend = useApiContext();

  return useMutation(
    (payload) =>
      backend.axiosInstance.post(apiEndPoint, payload, {
        ...config,
        responseType: 'blob'
      }),
    {
      ...options,
      onSuccess: async (res) => {
        try {
          const { data, headers } = res;
          if (!data) {
            console.error('File download failed: No data received');
            throw new Error('No file data received');
          }

          const contentDisposition = headers.get('content-disposition');
          let filename;

          if (contentDisposition) {
            filename =
              contentDisposition.match(/filename="?([^"]+)"?/)?.[1] ||
              'download-report';
          } else {
            filename = 'download-report';
            console.warn(
              'Content-Disposition header missing, using default filename'
            );
          }

          FileSaver.saveAs(data, filename);
        } catch (error) {
          console.error('Error saving file:', error);
        }
      }
    }
  );
};

