import FileSaver from 'file-saver';
import { useCallback, useState } from 'react';
import { toast } from 'react-toastify';
import { notifyError } from '../../flight/components/SharedLayouts/Toaster';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import adminPanelAPI from '../helpers/adminPanelAPI';

const extractFileName = (contentDisposition) => {
  if (!contentDisposition) return '';

  const utf8Match = contentDisposition.match(/filename\*=UTF-8''([^;]+)/);
  if (utf8Match) {
    return decodeURIComponent(utf8Match[1]);
  }

  const standardMatch = contentDisposition.match(/filename="(.+?)"/);
  if (standardMatch) {
    return standardMatch[1];
  }

  return '';
};

function useDownloadExcelCSVFileForAdmin() {
  const [isFileDownloading, setIsFileDownloading] = useState(false);

  function getFileExtension(fileExtension) {
    const lowerCaseFileExtension = fileExtension?.toLowerCase();

    switch (lowerCaseFileExtension) {
      case 'excel':
        return '.xlsx';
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
            adminPanelAPI.post(apiEndpoint, payload, requestConfig)
          );
        } else {
          response = await fileMutationToaster(
            adminPanelAPI.get(apiEndpoint, requestConfig)
          );
        }

        const extension = getFileExtension(fileType);
        const server_file_name = extractFileName(
          response.headers['content-disposition']
        );

        const file_name = server_file_name || fileName + extension;

        const file = new File([response?.data], file_name, {
          type: response.headers.get('Content-Type')
        });

        FileSaver.saveAs(file);
        return { success: true };
      } catch (error) {
        if (error.response?.data) {
          try {
            const textData = await error.response.data.text();
            const parsedError = JSON.parse(textData);
            handleOnErrorValidationMessage({ response: { data: parsedError } });
            notifyError(parsedError);
          } catch (parseError) {
            console.error('Error parsing error response:', parseError);
            notifyError(parseError);
          }
        }

        return { error: true, message: error.message };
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

export default useDownloadExcelCSVFileForAdmin;
