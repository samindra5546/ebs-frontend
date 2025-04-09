// hook/usePut.js
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import { notifyError } from '../../flight/components/SharedLayouts/Toaster';
import accountingAxiosInstance from '../utils/accountingAxiosInstance';

const useDelete = (
  apiEndpoint,
  onSuccessCallback,
  onErrorCallback,
  toastDisabled = false
) => {
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const { mutate, isLoading } = useMutation(
    // (id) => accountingAxiosInstance.delete(`${apiEndpoint}/${id}`),

    (input) => {
      // If input is an object with `id` and `params`, handle accordingly
      if (typeof input === 'object' && input?.id) {
        return accountingAxiosInstance.delete(`${apiEndpoint}/${input.id}`, {
          params: input.params || {}
        });
      }

      // Fallback: input is just the id
      return accountingAxiosInstance.delete(`${apiEndpoint}/${input}`);
    },

    {
      onSuccess: (response) => {
        onSuccessCallback(response.data.message);
      },
      onError: (errors) => {
        if (!toastDisabled) notifyError(errors.response?.data?.message);
        onErrorCallback(errors.response.data.message);
      }
    }
  );
  return {
    mutate,
    isLoading
  };
};

export default useDelete;

