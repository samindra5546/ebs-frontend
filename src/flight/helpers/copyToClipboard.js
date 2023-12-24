import copy from 'copy-to-clipboard';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const copyToClipboard = (text = '') => {
  if (text) {
    const success = copy(text);
    if (success) {
      toast.success('Text copied');
    } else {
      toast.error('Error copying text');
    }
  }
};

export default copyToClipboard;
