import FileSaver from "file-saver";
import flightAPI from "./flightAPI";
import { handleOnErrorValidationMessage } from "./validationMessageHandler";

export const downloadExcelCsvFile = async ({
  payload,
  apiEndoint,
  type,
  fileName,
}) => {
  try {
    const response = await flightAPI.post(apiEndoint, payload, {
      timeout: 3000,
      responseType: "blob",
    });

    let file_name = fileName + "." + (type === "excel" ? "xlsx" : "csv");

    var file = new File([response?.data], file_name, {
      type: response.headers.get("Content-Type"),
    });
    FileSaver.saveAs(file);
  } catch (error) {
    error.response.data.text().then((value) => {
      let e = JSON.parse(value);
      handleOnErrorValidationMessage({ response: { data: e } });
    });
  }
};
export const downloadExcelCsvFileGet = async ({
  apiEndoint,
  type,
  fileName,
}) => {
  try {
    const response = await flightAPI.get(apiEndoint, {
      timeout: 3000,
      responseType: "blob",
    });

    let file_name = fileName + "." + (type === "excel" ? "xlsx" : "csv");

    var file = new File([response?.data], file_name, {
      type: response.headers.get("Content-Type"),
    });
    FileSaver.saveAs(file);
  } catch (error) {
    error.response.data.text().then((value) => {
      let e = JSON.parse(value);
      handleOnErrorValidationMessage({ response: { data: e } });
    });
  }
};

