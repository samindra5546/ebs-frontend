import * as yup from 'yup';
const CurrencyValidationSchema = yup
  .object({
    currency: yup.string().required('Select a currency'),

    currencyName: yup.string().trim().required('Name of  Currency is required'),
    currencyCode: yup.string().trim().required('Select the currency code'),
    currencySymbol: yup.string().required('Symbol is required'),

    currencyUnitName: yup
      .string()
      .trim()
      .required('Unit is required')
      .matches(/^[A-Za-z]+$/, 'Currency Unit Name can only contain letters')
      .max(20, 'Unit can not be more than 20 characters'),
    isActive: yup.boolean()
  })
  .required();

export default CurrencyValidationSchema;

