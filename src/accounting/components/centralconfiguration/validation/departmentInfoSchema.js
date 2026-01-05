import * as yup from 'yup';
const departmentInfoSchema = yup
  .object({
    departmentName: yup
      .string()
      .trim()
      .required('Name of Department is required')
  })
  .required();

export default departmentInfoSchema;
