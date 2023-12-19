import * as yup from 'yup';

const CommonCOAMapValidationSchema = yup
  .object({
    fieldName: yup.string().trim().required(' required'),
  })
  .required();

export default CommonCOAMapValidationSchema;
