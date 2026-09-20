// --- third-party packages ---
import { useMutation } from '@tanstack/react-query';

// --- other modules ---
import { notifyError } from '@accounting/utils/customToast';

// --- local ---
import reconciliationAxiosInstance from '../Utils/reconciliationAxiosInstance';

/**
 * POST on the reconciliation service.
 *
 * `isMultipart` is here from the start - the asset module had to add it later
 * before any file-upload screen could work (see
 * .claude/memory/asset-management-guide.md's hook-drift note).
 * `onUploadProgress` is forwarded only on the multipart branch, so a plain
 * JSON caller is unaffected.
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
        return reconciliationAxiosInstance.post(apiEndpoint, payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
          ...(onUploadProgress ? { onUploadProgress } : {})
        });
      }

      return reconciliationAxiosInstance.post(apiEndpoint, payload);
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
