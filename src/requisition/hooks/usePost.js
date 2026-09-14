import { useMutation } from '@tanstack/react-query';

import errorMessageHandler from '@accounting/hooks/errorMessageHandler';

import requisitionAPI from '../helpers/requisitionAPI';

/**
 * POST through the requisition axios instance.
 *
 * Rewritten: the previous version had its whole mutation body commented out,
 * leaving `useMutation((data) => { onSuccess, onError, onSettled })`. That
 * parses (the block body is just a comma expression referencing the params) so
 * it never failed a build or a lint - but it issued no request, and because the
 * options object had been swallowed into the arrow body, no callback ever fired
 * either. It had no live consumer, so nothing was visibly broken; anything that
 * had adopted it would have silently done nothing.
 *
 * Object arguments, not accounting's positional list: requisition's own
 * `useGET` already takes an object, and accounting's `usePost(endpoint, onSuccess,
 * errorHandler, isMultipart, onUploadProgress)` is five positional params where
 * call sites must pass `undefined` to reach the last one.
 *
 * `onSuccess` receives `(message, data)` unwrapped from the envelope, matching
 * accounting's hooks so call sites read the same way in both modules.
 */
const usePost = ({
  endpoint = '',
  isMultipart = false,
  onUploadProgress,
  onSuccess = () => {},
  onError,
  onSettled
}) => {
  const { mutate, mutateAsync, isLoading } = useMutation(
    (payload) => {
      if (isMultipart) {
        return requisitionAPI.post(endpoint, payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
          ...(onUploadProgress && { onUploadProgress })
        });
      }

      return requisitionAPI.post(endpoint, payload);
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

export default usePost;
