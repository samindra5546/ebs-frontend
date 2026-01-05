import * as yup from 'yup';
const supplierManagementAddSchema = yup
  .object({
    supplierName: yup.string().trim().required('Supplier name is required'),
    supplierDescription: yup
      .string()
      .trim()
      .required('Supplier Description is required')
  })
  .required();

export default supplierManagementAddSchema;
