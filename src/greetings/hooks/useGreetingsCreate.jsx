import { useMutation } from '@tanstack/react-query';
import mutationToaster from '../../flight/helpers/mutationToaster';
import greetingsAPI from '../helpers/greetingsAPI';

const useGreetingsCreate = ({
  endpoint = '',
  isMultiPart = false,
  onSuccess = () => {},
  onError = () => {},
  onSettled = () => {}
}) => {
  const mutation = useMutation(
    (data) =>
      mutationToaster(
        greetingsAPI.post(endpoint, data, {
          headers: {
            'Content-Type': isMultiPart
              ? 'multipart/form-data'
              : 'application/json'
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

export default useGreetingsCreate;
