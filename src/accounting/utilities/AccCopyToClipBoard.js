import copy from 'copy-to-clipboard';
import { toast } from 'react-toastify';

const copyToClipboard = (text = '') => {
  if (text) {
    const success = copy(text);
    if (success) {
      toast.success('Copied');
    } else {
      toast.error('Error copying text');
    }
  }
};

export default copyToClipboard;

