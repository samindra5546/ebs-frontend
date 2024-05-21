import { useMutation } from '@tanstack/react-query';
import flightAPI from '../helpers/flightAPI';
import mutationToaster from '../helpers/mutationToaster';

const useFlightDelete = ({
  endpoint = '',
  onSuccess = () => {},
  onError = () => {},
  onSettled = () => {}
}) => {
  const mutation = useMutation(
    (deleteId) =>
      mutationToaster(
        flightAPI.delete(`${endpoint}/${deleteId}`, {
          headers: {
            'X-Idempotency-Key': deleteId
          }
        }),
        {
          pending: 'Deleting entry...'
        }
      ),
    {
      onSuccess,
      onError,
      onSettled
    }
  );

  return mutation;
};

export default useFlightDelete;
