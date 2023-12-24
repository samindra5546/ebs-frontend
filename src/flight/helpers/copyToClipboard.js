import copy from 'copy-to-clipboard';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const copyToClipboard = (text = '') => {
  if (text) {
    copy(text, {
      message: 'Press #{key} to copy',
      onCopy: () => toast.success('Text copied'),
      onError: () => toast.error('Error copying text')
    });
  }
};

export default copyToClipboard;
