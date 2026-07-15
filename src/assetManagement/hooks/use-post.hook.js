import { useMutation } from '@tanstack/react-query';
import { notifyError } from '../../accounting/utils/customToast';
import assetManagementAxiosInstance from '../Utils/assetManagementAxiosInstance';

const usePost = (
  apiEndpoint,
  onSuccessCallback,
  errorMessageHandler,
  isMultipart = false
) => {
  const { mutate, mutateAsync, isLoading } = useMutation(
    (payload) => {
      if (isMultipart) {
        return assetManagementAxiosInstance.post(apiEndpoint, payload, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
      }

      return assetManagementAxiosInstance.post(apiEndpoint, payload);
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

