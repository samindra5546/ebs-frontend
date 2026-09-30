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

    // A success handler that navigates away unmounts the page while isLoading
    // is still true, so the branch above never sees `false` and the toast
    // would spin forever. Dismiss on the way out, but only if this instance
    // raised it: the id is shared, and an idle sibling must not close another
    // hook's toast.
    return () => {
      if (isLoading) toast.dismiss('loading-toast');
    };
  }, [isLoading, message]);
};

export default useLoadingToast;

