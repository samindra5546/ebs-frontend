import { useMutation } from '@tanstack/react-query';
import mutationToaster from '../../flight/helpers/mutationToaster';
import groupFareAPI from '../helpers/groupFareAPI';

const useGroupFareCreate = ({
  endpoint = '',
  isMultiPart = false,
  onSuccess = () => {},
  onError = () => {},
  onSettled = () => {}
}) => {
  const mutation = useMutation(
    (data) =>
      mutationToaster(
        groupFareAPI.post(endpoint, data, {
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

export default useGroupFareCreate;
