import { useMutation } from '@tanstack/react-query';

import errorMessageHandler from '@accounting/hooks/errorMessageHandler';

import requisitionAPI from '../helpers/requisitionAPI';

/**
 * PUT through the requisition axios instance.
 *
 * `useIdInUrl` mirrors accounting's `usePut`: some requisition endpoints take
 * the id in the body (`UPDATE_REQUISITION__URL`) and others would want it in
 * the path, so the choice stays at the call site rather than being guessed here.
 */
const usePut = ({
  endpoint = '',
  isMultipart = false,
  useIdInUrl = false,
  onSuccess = () => {},
  onError,
  onSettled
}) => {
  const { mutate, mutateAsync, isLoading } = useMutation(
    (payload) => {
      const url = useIdInUrl ? `${endpoint}/${payload?.id}` : endpoint;

      if (isMultipart) {
        return requisitionAPI.put(url, payload, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      return requisitionAPI.put(url, payload);
    },
    {
      onSuccess: (response) =>
        onSuccess(response?.data?.message, response?.data?.data),
      onError: (error) =>
        onError ? onError(error) : errorMessageHandler(error),
      ...(onSettled && { onSettled })
    }
  );

  return { mutate, mutateAsync, isLoading };
};

export default usePut;
