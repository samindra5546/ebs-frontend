// --- third-party packages ---
import { useMutation } from '@tanstack/react-query';

// --- other modules ---
import { notifyError } from '@accounting/utils/customToast';

// --- local ---
import revenueAxiosInstance from '../Utils/revenueAxiosInstance';

/**
 * DELETE on the revenue service.
 *
 * Accepts either a bare id or `{ id, params }`, matching accounting's hook.
 */
const useDelete = (apiEndpoint, onSuccessCallback, onErrorCallback) => {
  const { mutate, isLoading } = useMutation(
    (input) => {
      if (typeof input === 'object' && input?.id) {
        return revenueAxiosInstance.delete(`${apiEndpoint}/${input.id}`, {
          params: input.params || {}
        });
      }

      return revenueAxiosInstance.delete(`${apiEndpoint}/${input}`);
    },
    {
      onSuccess: (response) => {
        onSuccessCallback(response?.data?.message);
      },
      onError: (errors) => {
        onErrorCallback
          ? onErrorCallback(errors)
          : notifyError(errors.response?.data?.message || 'Error occurred');
      }
    }
  );

  return { mutate, isLoading };
};

export default useDelete;
