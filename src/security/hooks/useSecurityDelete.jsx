import { useMutation } from '@tanstack/react-query';
import mutationToaster from '../../flight/helpers/mutationToaster';
import securityAPI from '../helpers/securityAPI';

const useSecurityDelete = ({
  endpoint = '',
  onSuccess = () => {},
  onError = () => {},
  onSettled = () => {}
}) => {
  const mutation = useMutation(
    (deleteId) =>
      mutationToaster(securityAPI.delete(`${endpoint}/${deleteId}`), {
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

export default useSecurityDelete;
