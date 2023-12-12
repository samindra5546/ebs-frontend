import FileSaver from 'file-saver';
import crmAPI from '../crmAPI';
import { handleOnErrorValidationMessage } from '../../../flight/helpers/validationMessageHandler';

export const excelFileDownloader = async ({ apiEndoint, fileName }) => {
  try {
    const response = await crmAPI.get(apiEndoint, {
      timeout: 3000,
      responseType: 'blob'
    });

    let file_name = fileName + '.' + 'xlsx';

    var file = new File([response?.data], file_name, {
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
