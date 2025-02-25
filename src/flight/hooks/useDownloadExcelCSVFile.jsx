import FileSaver from 'file-saver';
import { useCallback, useEffect, useState } from 'react';
import {
  notifyError,
  notifyInfo,
  notifySuccess
} from '../components/SharedLayouts/Toaster';
import flightAPI from '../helpers/flightAPI';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';

function useDownloadExcelCSVFile() {
  const [isFileDownloading, setIsFileDownloading] = useState(false);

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
          response = await flightAPI.post(apiEndpoint, payload, requestConfig);
        } else {
          response = await flightAPI.get(apiEndpoint, requestConfig);
        }

        // Handle file download
        const extension = fileType === 'excel' ? 'xlsx' : 'csv';
        const server_file_name = response.headers['content-disposition'];
        const file_name = server_file_name || `${fileName}.${extension}`;

        const file = new File([response?.data], file_name, {
          type: response.headers.get('Content-Type')
        });

        FileSaver.saveAs(file);
        notifySuccess('Downloaded successfully.');
        return { success: true };
      } catch (error) {
        if (error.response?.data) {
          try {
            const textData = await error.response.data.text();
            const parsedError = JSON.parse(textData);
            handleOnErrorValidationMessage({ response: { data: parsedError } });
          } catch (parseError) {
            console.error('Error parsing error response:', parseError);
          }
        }

        return { error: true, message: error.message };
      } finally {
        setIsFileDownloading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (isFileDownloading)
      notifyInfo('Downloading your file, please be patient.');
  }, [isFileDownloading]);

  return { downloadExcelCSVFile, isFileDownloading };
}

export default useDownloadExcelCSVFile;
