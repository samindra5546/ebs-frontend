// hook/usePut.js
import { useMutation } from '@tanstack/react-query';
import { notifyError } from '../../flight/components/SharedLayouts/Toaster';
import assetManagementAxiosInstance from '../Utils/assetManagementAxiosInstance';

const usePut = (apiEndpoint, onSuccessCallback) => {
  const { mutate, isLoading } = useMutation(
    (payload) => assetManagementAxiosInstance.put(apiEndpoint, payload),
    {
      onSuccess: (response) => {
        onSuccessCallback(response.data.message);
      },
      onError: (errors) => {
        notifyError(errors.response.data.message);
        // onErrorCallback(errors.response.data.message);
      }
    }
  );

  return {
    mutate,
    isLoading
  };
};

export default usePut;

