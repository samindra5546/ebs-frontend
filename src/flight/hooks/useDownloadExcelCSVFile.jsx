import FileSaver from 'file-saver';
import { useCallback, useState } from 'react';
import { toast } from 'react-toastify';
import { notifyError } from '../components/SharedLayouts/Toaster';
import flightAPI from '../helpers/flightAPI';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';

function useDownloadExcelCSVFile() {
  const [isFileDownloading, setIsFileDownloading] = useState(false);

  function getFileExtension(fileExtension) {
    const lowerCaseFileExtension = fileExtension?.toLowerCase();

    switch (lowerCaseFileExtension) {
      case 'excel':
        return '.excel';
      case 'csv':
        return '.csv';
      default:
        return `.${lowerCaseFileExtension}`;
    }
  }

  const downloadExcelCSVFile = useCallback(
    async ({
      requestType = 'POST',
      payload = {},
      apiEndpoint,
      fileType = 'excel',
      fileName = ''
    }) => {
      if (!apiEndpoint) {
        notifyError('your API Endpoint is not valid');
      }

      setIsFileDownloading(true);

      try {
        const requestConfig = { responseType: 'blob' };
        const method = requestType?.trim()?.toUpperCase();

        let response;
        if (method === 'POST') {
          response = await fileMutationToaster(
            flightAPI.post(apiEndpoint, payload, requestConfig)
          );
        } else {
          response = await fileMutationToaster(
            flightAPI.get(apiEndpoint, requestConfig)
          );
        }

        // Handle file download
        const extension = getFileExtension(fileType);
        const server_file_name = response.headers['content-disposition'];
        const file_name = server_file_name || fileName + extension;
        console.log('fileName', fileName);
        console.log('extension', extension);

        const file = new File([response?.data], file_name, {
          type: response.headers.get('Content-Type')
        });

        FileSaver.saveAs(file);
        return { success: true, error: false };
      } catch (error) {
        let errorMessage = error.message;

        if (error.response?.data) {
          try {
            const textData = await error.response.data.text();
            const parsedError = JSON.parse(textData);
            handleOnErrorValidationMessage({ response: { data: parsedError } });
            notifyError(parsedError);
            errorMessage = parsedError;
          } catch (parseError) {
            console.error('Error parsing error response:', parseError);
            notifyError(parseError);
            errorMessage = parseError.message;
          }
        }

        return { success: false, error: true, message: errorMessage };
      } finally {
        setIsFileDownloading(false);
      }
    },
    []
  );

  return { downloadExcelCSVFile, isFileDownloading };
}

const fileMutationToaster = (promise) =>
  toast.promise(promise, {
    pending: 'File is Downloading...',
    success: 'File Downloaded Successfully'
  });

export default useDownloadExcelCSVFile;
