import { useMutation } from '@tanstack/react-query';
import mutationToaster from '../../flight/helpers/mutationToaster';
import greetingsAPI from '../helpers/greetingsAPI';

const useGreetingsDelete = ({
  endpoint = '',
  onSuccess = () => {},
  onError = () => {},
  onSettled = () => {}
}) => {
  const mutation = useMutation(
    (deleteId) =>
      mutationToaster(greetingsAPI.delete(`${endpoint}/${deleteId}`), {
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

export default useGreetingsDelete;
