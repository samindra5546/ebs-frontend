// hook/usePatch.js
import { useMutation } from '@tanstack/react-query';
import accountingAxiosInstance from '../utils/accountingAxiosInstance';
import errorMessageHandler from './errorMessageHandler';

const usePatch = (
  apiEndpoint,
  onSuccessCallback,
  isMultipart = false,
  mutationOptions = {},
  useIdInUrl = false
) => {
  const { mutate, mutateAsync, isLoading } = useMutation(
    (payload) => {
      const url = useIdInUrl ? `${apiEndpoint}/${payload?.id}` : apiEndpoint;

      if (isMultipart) {
        return accountingAxiosInstance.patch(url, payload, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
      }

      return accountingAxiosInstance.patch(url, payload);
    },
    {
      onSuccess: (response) => {
        onSuccessCallback(response?.data?.message, response?.data?.data);
      },
      onError: (errors) => {
        errorMessageHandler(errors);
      },
      ...mutationOptions
    }
  );

  return {
    mutate,
    mutateAsync,
    isLoading
  };
};

export default usePatch;
