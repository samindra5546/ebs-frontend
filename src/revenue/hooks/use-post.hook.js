// --- third-party packages ---
import { useMutation } from '@tanstack/react-query';

// --- other modules ---
import { notifyError } from '@accounting/utils/customToast';

// --- local ---
import revenueAxiosInstance from '../Utils/revenueAxiosInstance';

/**
 * POST on the revenue service.
 *
 * `isMultipart` is here from the start so a file-upload screen needs no hook
 * change. `onUploadProgress` is forwarded only on the multipart branch, so a
 * plain JSON caller is unaffected.
 */
const usePost = (
  apiEndpoint,
  onSuccessCallback,
  errorHandler,
  isMultipart = false,
  onUploadProgress
) => {
  const { mutate, mutateAsync, isLoading } = useMutation(
    (payload) => {
      if (isMultipart) {
        return revenueAxiosInstance.post(apiEndpoint, payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
          ...(onUploadProgress ? { onUploadProgress } : {})
        });
      }

      return revenueAxiosInstance.post(apiEndpoint, payload);
    },
    {
      onSuccess: (response) => {
        onSuccessCallback(response?.data?.message, response?.data?.data);
      },
      onError: (errors) => {
        errorHandler
          ? errorHandler(errors)
          : notifyError(errors.response?.data?.message || 'Error occurred');
      }
    }
  );

  return { mutate, mutateAsync, isLoading };
};

export default usePost;
