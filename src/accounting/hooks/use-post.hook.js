import { useMutation } from '@tanstack/react-query';
import { notifyError } from '../../flight/components/SharedLayouts/Toaster';
import accountingAxiosInstance from '../utils/accountingAxiosInstance';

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
        return accountingAxiosInstance.post(apiEndpoint, payload, {
          headers: {
            'Content-Type': 'multipart/form-data'
          },
          ...(onUploadProgress && { onUploadProgress })
        });
      }

      return accountingAxiosInstance.post(apiEndpoint, payload);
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

export default usePost;

