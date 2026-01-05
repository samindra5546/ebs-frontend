import { useMutation } from '@tanstack/react-query';
// import mutationToaster from '../helpers/mutationToaster';
import requisitionAPI from '../helpers/requisitionAPI';

const usePost = ({
  endpoint = '',
  isMultiPart = false,
  onSuccess = () => {},
  onError = () => {},
  onSettled = () => {}
}) => {
  const mutation = useMutation(
    (data) =>
      // mutationToaster(
      //   requisitionAPI.post(endpoint, data, {
      //     headers: {
      //       'Content-Type': isMultiPart
      //         ? 'multipart/form-data'
      //         : 'application/json'
      //     }
      //   })
      // ),
    {
      onSuccess,
      onError,
      onSettled
    }
  );

  return mutation;
};

export default usePost;
