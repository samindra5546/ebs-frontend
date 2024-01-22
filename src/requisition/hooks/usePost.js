import { useMutation } from '@tanstack/react-query';
import { notifyError } from '../../flight/components/SharedLayouts/Toaster';
import requisitionAPI from '../helpers/requisitionAPI';

const usePost = (apiEndpoint, onSuccessCallback) => {
  const { mutate, isLoading } = useMutation(
    (payload) => requisitionAPI.post(apiEndpoint, payload),
    {
      onSuccess: (response) => {
        onSuccessCallback(response?.data?.message, response?.data?.data);
      },
      onError: (errors) => {
        notifyError(errors?.response?.data?.message);
        console.log(errors?.response?.data?.message);
      }
    }
  );
  return {
    mutate,
    isLoading
  };
};
export default usePost;
