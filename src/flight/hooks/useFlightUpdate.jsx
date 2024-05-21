import { useMutation } from '@tanstack/react-query';
import flightAPI from '../helpers/flightAPI';
import mutationToaster from '../helpers/mutationToaster';

const useFlightUpdate = ({
  endpoint = '',
  isMultiPart = false,
  onSuccess = () => {},
  onError = () => {},
  onSettled = () => {}
}) => {
  const mutation = useMutation(
    (data) =>
      mutationToaster(
        flightAPI.put(endpoint, data, {
          headers: {
            'Content-Type': isMultiPart
              ? 'multipart/form-data'
              : 'application/json',
            'X-Idempotency-Key': data?.id || ''
          }
        })
      ),
    {
      onSuccess,
      onError,
      onSettled
    }
  );

  return mutation;
};

export default useFlightUpdate;
