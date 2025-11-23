import { useEffect } from 'react';
import { toast } from 'react-toastify';

const useLoadingToast = (isLoading = false, message = 'Processing...') => {
  useEffect(() => {
    if (isLoading) {
      toast.loading(message, {
        autoClose: false,
        toastId: 'loading-toast',
        closeButton: false
      });
    } else {
      toast.dismiss('loading-toast');
    }
  }, [isLoading, message]);
};

export default useLoadingToast;

