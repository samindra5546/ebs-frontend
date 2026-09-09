import { useMutation } from '@tanstack/react-query';

import errorMessageHandler from '@accounting/hooks/errorMessageHandler';

import requisitionAPI from '../helpers/requisitionAPI';

/**
 * DELETE through the requisition axios instance.
 *
 * Accepts either a bare id or `{ id, params }`, same as accounting's
 * `useDelete` - every requisition delete today is `DELETE ${endpoint}/${id}`,
 * but the object form is there so a query string does not force a call site
 * back to a manual axios call.
 *
 * Deliberately does NOT carry accounting's `showDeleteModal` state: nothing
 * consumes it there either, and confirmation in this codebase goes through
 * `deleteConfirmation()` / `checkForConfirmation()` at the call site.
 */
const useDelete = ({
  endpoint = '',
  onSuccess = () => {},
  onError,
  onSettled
}) => {
  const { mutate, mutateAsync, isLoading } = useMutation(
    (input) => {
      if (input && typeof input === 'object' && input?.id) {
        return requisitionAPI.delete(`${endpoint}/${input.id}`, {
          params: input.params ?? {}
        });
      }

      return requisitionAPI.delete(`${endpoint}/${input}`);
    },
    {
      onSuccess: (response) =>
        onSuccess(response?.data?.message, response?.data?.data),
      onError: (error) =>
        onError ? onError(error) : errorMessageHandler(error),
      ...(onSettled && { onSettled })
    }
  );

  return { mutate, mutateAsync, isLoading };
};

export default useDelete;
