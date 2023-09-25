import * as yup from 'yup'
const CurrencyValidationSchema = yup
  .object({
    currencyName: yup.string().trim().required('Name of  Currency is required'),
    currencyCode: yup
      .string()
      .max(6, 'Currency Code cannot be more than 6 characters')
      .required('Currency Code is required')
      .matches(/^[A-Z]*$/, 'currency Code must contain only capital letters'),
    // currencyCode: yup
    //   .string()
    //   .max(6, 'Currency Code cannot be more than 6 characters')
    //   .required('Currency Code is required')
    //   .transform((value) => {
    //     return value.toUpperCase()
    //   }),

    currencySymbol: yup
      .string()
      .max(200, 'Symbol can not be more than 200 characters'),
    currencyUnitName: yup.string(),
    currencySubUnitName: yup
      .string()
      .trim()
      .max(200, 'Subunit can not be more than 200 characters'),
    isActive: yup.boolean(),
    baseCurrYn: yup.boolean(),
  })
  .required()

export default CurrencyValidationSchema
