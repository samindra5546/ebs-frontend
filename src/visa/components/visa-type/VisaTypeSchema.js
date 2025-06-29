import * as yup from 'yup';
export const visaTypeSchema = yup
  .object({
    name: yup
      .string()
      .trim()
      .required('Visa type name is required')
      .max(100, "Visa type name shouldn't be larger than 100 characters"),
    description: yup
      .string()
      .trim()
      .nullable()
      .max(200, "Description shouldn't be larger than 200 characters")
  })
  .required();