import { useMutation } from '@tanstack/react-query';
import { notifyError } from '../../flight/components/SharedLayouts/Toaster';
import assetManagementAxiosInstance from '../Utils/assetManagementAxiosInstance';

const usePost = (apiEndpoint, onSuccessCallback, errorMessageHandler) => {
  const { mutate, isLoading } = useMutation(
    (payload) => assetManagementAxiosInstance.post(apiEndpoint, payload),
    {
      onSuccess: (response) => {
        onSuccessCallback(
          response?.data?.message,
          response?.data?.data,
          response?.data?.statusCode
        );
      },
      onError: (errors) => {
        errorMessageHandler
          ? errorMessageHandler(errors)
          : notifyError(errors.response.data.message);
        // console.log(errors.response.data.message);
      }
    }
  );
  return {
    mutate,
    isLoading
  };
};
export default usePost;

