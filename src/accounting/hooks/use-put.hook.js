// hook/usePut.js
import { useMutation } from '@tanstack/react-query';
import accountingAxiosInstance from '../utils/accountingAxiosInstance';
import errorMessageHandler from './errorMessageHandler';

/**
 * Builds the PUT hook for one backend - see createUseGET in use-get.hook.js.
 * The default export is accounting's.
 */
export const createUsePut = (axiosInstance) => {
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
          return axiosInstance.put(url, payload, {
            headers: {
              'Content-Type': 'multipart/form-data'
            }
          });
        }

        return axiosInstance.put(url, payload);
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
      isLoading
    };
  };

  return usePut;
};

const usePut = createUsePut(accountingAxiosInstance);

export default usePut;
