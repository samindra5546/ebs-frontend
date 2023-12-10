import { useMutation } from '@tanstack/react-query';
import mutationToaster from '../../flight/helpers/mutationToaster';
import crmAPI from '../utilities/crmAPI';

const useCrmCreate = ({
  endpoint = '',
  isMultiPart = false,
  onSuccess = () => {},
  onError = () => {},
  onSettled = () => {}
}) => {
  const mutation = useMutation(
    (data) =>
      mutationToaster(
        crmAPI.post(endpoint, data, {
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

export default useCrmCreate;
