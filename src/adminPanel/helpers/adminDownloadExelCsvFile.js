import FileSaver from 'file-saver';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import adminPanelAPI from './adminPanelAPI';

export const adminDownloadExelCsvFilePost = async ({
  payload,
  apiEndoint,
  type,
  fileName
}) => {
  try {
    const response = await adminPanelAPI.post(apiEndoint, payload, {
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

export const adminDownloadExcelCsvFileGet = async ({
  apiEndoint,
  type,
  fileName
}) => {
  try {
    const response = await adminPanelAPI.get(apiEndoint, {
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
