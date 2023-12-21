import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const copyToClipboard = async (text) => {
  if (text) {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Text copied');
    } catch (error) {
      toast.error('Error copying text');
    }
  }
};

export default copyToClipboard;
