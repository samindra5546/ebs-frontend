import { useMutation } from '@tanstack/react-query';
import mutationToaster from '../../flight/helpers/mutationToaster';
import codAPI from '../helpers/codAPI';

const useCodDelete = ({
  endpoint = '',
  onSuccess = () => {},
  onError = () => {},
  onSettled = () => {}
}) => {
  const mutation = useMutation(
    (deleteId) =>
      mutationToaster(codAPI.delete(`${endpoint}/${deleteId}`), {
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

export default useCodDelete;
