import { useMutation } from '@tanstack/react-query';
import mutationToaster from '../../flight/helpers/mutationToaster';
import adminPanelAPI from '../helpers/adminPanelAPI';

const useAdminPanelUpdate = ({
  endpoint = '',
  isMultiPart = false,
  idempotencyKey = null,
  onSuccess = () => {},
  onError = () => {},
  onSettled = () => {}
}) => {
  const headers = {
    'Content-Type': isMultiPart ? 'multipart/form-data' : 'application/json'
  };

  if (idempotencyKey) {
    headers['X-Idempotency-Key'] = idempotencyKey;
  }

  return useMutation(
    (data) =>
      mutationToaster(
        adminPanelAPI.put(endpoint, data, {
          headers
        })
      ),
    {
      onSuccess,
      onError,
      onSettled
    }
  );
};

export default useAdminPanelUpdate;
