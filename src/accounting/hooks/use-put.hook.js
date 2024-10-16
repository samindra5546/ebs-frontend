// hook/usePut.js
import { useMutation } from '@tanstack/react-query';
import { notifyError } from '../../flight/components/SharedLayouts/Toaster';
import accountingAxiosInstance from '../utils/accountingAxiosInstance';

const usePut = (apiEndpoint, onSuccessCallback) => {
  const { mutate, isLoading } = useMutation(
    (payload) => accountingAxiosInstance.put(apiEndpoint, payload),
    {
      onSuccess: (response) => {
        onSuccessCallback(response?.data?.message, response?.data?.data);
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

