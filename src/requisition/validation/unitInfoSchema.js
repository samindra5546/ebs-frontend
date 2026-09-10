import * as yup from 'yup';

const unitInfoSchema = yup
  .object({
    unitName: yup.string().trim().required('Name of Unit is required')
  })
  .required();

export default unitInfoSchema;
