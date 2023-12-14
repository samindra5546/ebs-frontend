import FileSaver from 'file-saver';
import crmAPI from '../crmAPI';
import { toast } from 'react-toastify';

export const crmExcelResponseExporter = async ({
  apiEndoint,
  fileName,
  payload,
  reset
}) => {
  try {
    // API Calling
    const response = await toast.promise(
      crmAPI.post(apiEndoint, payload, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        timeout: 3000,
        responseType: 'blob'
      }),
      {
        pending: 'Submitting...'
      }
    );

    if (response?.data?.type === 'application/octet-stream') {
      // File Saving
      let file_name = fileName + '.' + 'xlsx';
      const blob = new Blob([response?.data], {
        type: response.headers.get('Content-Type')
      });
      FileSaver.saveAs(blob, file_name);
      toast.warning(
        "Oops! It looks like there was an issue and we couldn't create the lead(s) at the moment. Please try again"
      );
      reset();
    } else {
      response?.data?.text().then((value) => {
        toast.success(value);
        reset();
      });
    }
  } catch (error) {
    // error handiling
    error?.response?.data?.text().then((value) => {
      toast.error(value);
      reset();
    });
  }
};
