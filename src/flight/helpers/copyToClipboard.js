import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const copyToClipboard = async (text = '') => {
  if (text) {
    try {
      // Check if navigator.clipboard is available
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        toast.success('Text copied');
      } else {
        toast.error('Clipboard API not supported');
        throw new Error('Clipboard API not supported');
      }
    } catch (error) {
      console.log(error);
      toast.error('Error copying text');
    }
  }
};

export default copyToClipboard;
