// --- third-party packages ---
import { useMutation } from '@tanstack/react-query';

// --- other modules ---
import { notifyError } from '@accounting/utils/customToast';

// --- local ---
import reconciliationAxiosInstance from '../Utils/reconciliationAxiosInstance';

/**
 * DELETE on the reconciliation service.
 *
 * Accepts either a bare id or `{ id, params }`, matching accounting's hook -
 * the asset module's copy is still the older id-only form.
 */
const useDelete = (apiEndpoint, onSuccessCallback, onErrorCallback) => {
  const { mutate, isLoading } = useMutation(
    (input) => {
      if (typeof input === 'object' && input?.id) {
        return reconciliationAxiosInstance.delete(
          `${apiEndpoint}/${input.id}`,
          { params: input.params || {} }
        );
      }

      return reconciliationAxiosInstance.delete(`${apiEndpoint}/${input}`);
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
