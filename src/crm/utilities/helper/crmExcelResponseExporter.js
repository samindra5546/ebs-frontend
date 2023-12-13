import FileSaver from 'file-saver';
import crmAPI from '../crmAPI';
import { toast } from 'react-toastify';

export const crmExcelResponseExporter = async ({
  apiEndoint,
  fileName,
  payload
}) => {
  try {
    // API Calling
    const promise = crmAPI.post(apiEndoint, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      timeout: 3000,
      responseType: 'blob'
    });

    const response = await toast.promise(promise, {
      pending: 'Submitting...'
    });
    console.log(response);

    if (response?.data?.type === 'application/octet-stream') {
      // File Saving
      let file_name = fileName + '.' + 'xlsx';
      const blob = new Blob([response?.data], {
        type: response.headers.get('Content-Type')
      });
      FileSaver.saveAs(blob, file_name);
    } else {
      response?.data?.text().then((value) => {
        toast.success(value);
      });
    }
  } catch (error) {
    // error handiling
    error?.response?.data?.text().then((value) => {
      toast.error(value);
    });
  }
};
