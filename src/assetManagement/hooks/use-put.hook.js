// hook/usePut.js
import { useMutation } from '@tanstack/react-query';
import { notifyError } from '../../accounting/utils/customToast';
import assetManagementAxiosInstance from '../Utils/assetManagementAxiosInstance';
import errorMessageHandler from '../../accounting/hooks/errorMessageHandler';

const usePut = (
  apiEndpoint,
  onSuccessCallback,
  isMultipart = false,
  mutationOptions = {},
  useIdInUrl = false
) => {
  const { mutate, isLoading } = useMutation(
    (payload) => {
      const url = useIdInUrl ? `${apiEndpoint}/${payload?.id}` : apiEndpoint;
      if (isMultipart) {
        return assetManagementAxiosInstance.put(url, payload, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
      }

      return assetManagementAxiosInstance.put(url, payload);
    },
    {
      onSuccess: (response) => {
        onSuccessCallback(response?.data?.message, response?.data?.data);
      },
      onError: (errors) => {
        errorMessageHandler(errors) ||
          notifyError(errors.response?.data?.message || 'Error occurred');
      },
      ...mutationOptions
    }
  );

  return {
    mutate,
    isLoading
  };
};

export default usePut;

