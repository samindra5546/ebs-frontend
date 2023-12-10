import { useMutation } from '@tanstack/react-query';
import insuranceAPI from '../helpers/insuranceAPI';
import mutationToaster from '../../flight/helpers/mutationToaster';

const useInsuranceDelete = ({
  endpoint = '',
  onSuccess = () => {},
  onError = () => {},
  onSettled = () => {}
}) => {
  const mutation = useMutation(
    (deleteId) =>
      mutationToaster(insuranceAPI.delete(`${endpoint}/${deleteId}`), {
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

export default useInsuranceDelete;
