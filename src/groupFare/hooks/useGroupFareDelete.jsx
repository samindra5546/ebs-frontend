import { useMutation } from '@tanstack/react-query';
import mutationToaster from '../../flight/helpers/mutationToaster';
import groupFareAPI from '../helpers/groupFareAPI';

const useGroupFareDelete = ({
  endpoint = '',
  onSuccess = () => {},
  onError = () => {},
  onSettled = () => {}
}) => {
  const mutation = useMutation(
    (deleteId) =>
      mutationToaster(groupFareAPI.delete(`${endpoint}/${deleteId}`), {
        pending: 'Deleting entry...'
      }),
    {
      onSuccess,
      onError,
      onSettled
    }
  );

  return mutation;
};

export default useGroupFareDelete;

