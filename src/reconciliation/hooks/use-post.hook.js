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
 *
 * `withQueryParams` is for endpoints that take their fields in the QUERY
 * STRING beside a body - `BankStatementUpload/Upload` binds bankCode, the
 * statement dates and bankAccountId `[FromQuery]` and only the file from the
 * multipart body. When set, `mutate` takes `{ body, params }` and `params`
 * goes to axios as its `params` config. Opt-in, so every existing caller's
 * `mutate(payload)` is unchanged.
 */
const usePost = (
  apiEndpoint,
  onSuccessCallback,
  errorHandler,
  isMultipart = false,
  onUploadProgress = undefined,
  withQueryParams = false
) => {
  const { mutate, mutateAsync, isLoading } = useMutation(
    (variables) => {
      const payload = withQueryParams ? variables?.body : variables;
      const queryConfig =
        withQueryParams && variables?.params
          ? { params: variables.params }
          : {};

      if (isMultipart) {
        return reconciliationAxiosInstance.post(apiEndpoint, payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
          ...(onUploadProgress ? { onUploadProgress } : {}),
          ...queryConfig
        });
      }

      return reconciliationAxiosInstance.post(
        apiEndpoint,
        payload,
        queryConfig
      );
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
