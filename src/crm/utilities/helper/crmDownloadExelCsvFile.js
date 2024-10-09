import FileSaver from 'file-saver';
import { handleOnErrorValidationMessage } from '../../../flight/helpers/validationMessageHandler';
import crmAPI from '../crmAPI';

export const crmDownloadExcelCsvFile = async ({
  payload,
  apiEndoint,
  type,
  fileName
}) => {
  try {
    const response = await crmAPI.post(apiEndoint, payload, {
      timeout: 3000,
      responseType: 'blob'
    });

    let file_name = fileName + '.' + (type === 'excel' ? 'xlsx' : 'csv');

    let file = new File([response?.data], file_name, {
      type: response.headers.get('Content-Type')
    });
    FileSaver.saveAs(file);
  } catch (error) {
    error.response.data.text().then((value) => {
      let e = JSON.parse(value);
      handleOnErrorValidationMessage({ response: { data: e } });
    });
  }
};

export const crmDownloadExcelCsvFileGet = async ({
  apiEndoint,
  type,
  fileName,
  setIsLoading = () => {}
}) => {
  try {
    setIsLoading(true);
    const response = await crmAPI.get(apiEndoint, {
      timeout: 3000,
      responseType: 'blob'
    });

    let file_name = fileName + '.' + (type === 'excel' ? 'xlsx' : 'csv');

    let file = new File([response?.data], file_name, {
      type: response.headers.get('Content-Type')
    });
    FileSaver.saveAs(file);

    setIsLoading(false);
  } catch (error) {
    error.response.data.text().then((value) => {
      let e = JSON.parse(value);
      handleOnErrorValidationMessage({ response: { data: e } });
    });
  } finally {
    setIsLoading(false);
  }
};
