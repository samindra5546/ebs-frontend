// --- third-party packages ---
import { useMutation } from '@tanstack/react-query';

// --- other modules ---
import { notifyError } from '@accounting/utils/customToast';

// --- local ---
import reconciliationAxiosInstance from '../Utils/reconciliationAxiosInstance';

/**
 * PUT on the reconciliation service.
 *
 * `useIdInUrl` appends `/{payload.id}` for endpoints shaped that way; the
 * default sends the id in the body, as most endpoints here do.
 */
const usePut = (
  apiEndpoint,
  onSuccessCallback,
  isMultipart = false,
  mutationOptions = {},
  useIdInUrl = false
) => {
  const { mutate, isLoading } = useMutation(
    (payload) => {
      const url = useIdInUrl ? `${apiEndpoint}/${payload?.id}` : apiEndpoint;

      if (isMultipart) {
        return reconciliationAxiosInstance.put(url, payload, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      return reconciliationAxiosInstance.put(url, payload);
    },
    {
      onSuccess: (response) => {
        onSuccessCallback(response?.data?.message, response?.data?.data);
      },
      onError: (errors) => {
        notifyError(errors.response?.data?.message || 'Error occurred');
      },
      ...mutationOptions
    }
  );

  return { mutate, isLoading };
};

export default usePut;
