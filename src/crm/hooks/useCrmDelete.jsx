import { useMutation } from '@tanstack/react-query';
import crmAPI from '../utilities/crmAPI';
import mutationToaster from '../../flight/helpers/mutationToaster';

const useCrmDelete = ({
  endpoint = '',
  onSuccess = () => {},
  onError = () => {},
  onSettled = () => {}
}) => {
  const mutation = useMutation(
    (deleteId) =>
      mutationToaster(crmAPI.delete(`${endpoint}/${deleteId}`), {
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

export default useCrmDelete;
