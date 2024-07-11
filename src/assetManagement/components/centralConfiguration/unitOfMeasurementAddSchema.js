import * as yup from 'yup';
const subCategoryManagementAddSchema = yup
  .object({
    subCategoryId: yup
      .string()
      .trim()
      .required('Sub Category select is required'),
    unitOfMeasurementName: yup
      .string()
      .trim()
      .required('Unit Of Measurement Name is required'),
    unitOfMeasurementDescription: yup
      .string()
      .trim()
      .required('Unit Of Measurement Description is required')
  })
  .required();

export default subCategoryManagementAddSchema;

