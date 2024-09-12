import FileSaver from 'file-saver';
import mutationToaster from '../../../flight/helpers/mutationToaster';
import { handleOnErrorValidationMessage } from '../../../flight/helpers/validationMessageHandler';
import crmAPI from '../crmAPI';

export const crmExcelExporter = async ({ apiEndoint, fileName }) => {
  try {
    // API calling
    const response = await mutationToaster(
      crmAPI.get(apiEndoint, {
        timeout: 3000,
        responseType: 'blob'
      })
    );
    // file saving
    let file_name = fileName + '.' + 'xlsx';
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
