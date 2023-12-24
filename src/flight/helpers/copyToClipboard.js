import copy from 'copy-to-clipboard';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const copyToClipboard = (text = '') => {
  if (text) {
    try {
      // Assume the copy function returns a promise
      copy(text, {
        message: 'Press #{key} to copy',
        onCopy: () => toast.success('Text copied')
      });
    } catch (error) {
      console.error(error);
      toast.error('Error copying text');
    }
  }
};

export default copyToClipboard;
