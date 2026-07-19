import * as yup from 'yup';

const assetRegistrationUpdateSchema = yup
  .object({
    assetName: yup.string().trim().required('Asset Name is required'),
    purchaseDate: yup.string().required('Purchase Date is required')
  })
  .required();

export default assetRegistrationUpdateSchema;
