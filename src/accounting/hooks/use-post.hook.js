import { useMutation } from '@tanstack/react-query';
import { notifyError } from '@accounting/utils/customToast';
import accountingAxiosInstance from '../utils/accountingAxiosInstance';

/**
 * Builds the POST hook for one backend - see createUseGET in use-get.hook.js.
 * The default export is accounting's.
 */
export const createUsePost = (axiosInstance) => {
  const usePost = (
    apiEndpoint,
    onSuccessCallback,
    errorMessageHandler,
    isMultipart = false,
    onUploadProgress = undefined
  ) => {
    const { mutate, mutateAsync, isLoading } = useMutation(
      (payload) => {
        if (isMultipart) {
          return axiosInstance.post(apiEndpoint, payload, {
            headers: {
              'Content-Type': 'multipart/form-data'
            },
            ...(onUploadProgress && { onUploadProgress })
          });
        }

        return axiosInstance.post(apiEndpoint, payload);
      },
      {
        onSuccess: (response) => {
          onSuccessCallback(response?.data?.message, response?.data?.data);
        },
        onError: (errors) => {
          errorMessageHandler
            ? errorMessageHandler(errors)
            : notifyError(errors.response?.data?.message || 'Error occurred');
        }
      }
    );

    return {
      mutate,
      isLoading,
      mutateAsync
    };
  };

  return usePost;
};

const usePost = createUsePost(accountingAxiosInstance);

export default usePost;
