import { useState, useRef } from 'react';
import { toast } from 'react-toastify';

const useLoadingToast = () => {
  const [isLoading, setIsLoading] = useState(false);
  const loadingToastId = useRef(null); // Use useRef to persist toast ID

  const startLoading = (msg = 'Processing...') => {
    setIsLoading(true);
    loadingToastId.current = toast.loading(msg); // Store the toast ID persistently
  };

  const stopLoading = (success = true, message = 'Operation successful!') => {
    setIsLoading(false);
    if (loadingToastId.current) {
      toast.update(loadingToastId.current, {
        render: message,
        type: success ? 'success' : 'error',
        isLoading: false,
        autoClose: 3000,
        closeButton: true
      });
      loadingToastId.current = null; // Reset after updating
    }
  };

  return { isLoading, startLoading, stopLoading };
};

export default useLoadingToast;

