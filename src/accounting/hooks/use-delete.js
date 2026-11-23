// hook/useDelete.js
// --- third-party packages ---
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';

// --- @accounting module ---
import { notifyError } from '@accounting/utils/customToast';

// --- local ---
import accountingAxiosInstance from '../utils/accountingAxiosInstance';

/**
 * Builds the DELETE hook for one backend - see createUseGET in
 * use-get.hook.js. The default export is accounting's.
 */
export const createUseDelete = (axiosInstance) => {
  const useDelete = (apiEndpoint, onSuccessCallback, onErrorCallback) => {
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    const { mutate, isLoading } = useMutation(
      // (id) => axiosInstance.delete(`${apiEndpoint}/${id}`),

      (input) => {
        // If input is an object with `id` and `params`, handle accordingly
        if (typeof input === 'object' && input?.id) {
          return axiosInstance.delete(`${apiEndpoint}/${input.id}`, {
            params: input.params || {}
          });
        }

        // An object with NO `id` key at all: nothing goes in the path, only the
        // query - `{ params: { key, isPrefix } }`, or `{}` for a bare DELETE
        // (e.g. Cache/RemoveAll). Added 2026-11-15; such input used to build
        // `${apiEndpoint}/[object Object]`, so no existing caller relied on it.
        // `{ id: undefined }` still takes the fallback below on purpose, so a
        // missing id never turns into a delete against the bare endpoint.
        if (input && typeof input === 'object' && !('id' in input)) {
          return axiosInstance.delete(apiEndpoint, {
            params: input.params || {}
          });
        }

        // Fallback: input is just the id
        return axiosInstance.delete(`${apiEndpoint}/${input}`);
      },

      {
        onSuccess: (response) => {
          onSuccessCallback(response.data.message);
        },
        onError: (errors) => {
          onErrorCallback
            ? onErrorCallback(errors)
            : notifyError(errors.response?.data?.message || 'Error occurred');
        }
      }
    );
    return {
      mutate,
      isLoading
    };
  };

  return useDelete;
};

const useDelete = createUseDelete(accountingAxiosInstance);

export default useDelete;
