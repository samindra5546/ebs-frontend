export const rateTypeSchema = yup
  .object({
    code: yup
      .string()
      .trim()
      .required('Rate type code is required')
      .max(100, "Rate type code shouldn't be larger than 100 characters"),
    title: yup
      .string()
      .trim()
      .nullable()
      .max(200, "title shouldn't be larger than 200 characters")
  })
  .required();
