import * as yup from 'yup';
const CurrencyRateValidationSchema = yup
  .object()
  .shape({
    currencyInformationId: yup.number()
      .transform((value) => (isNaN(value) ? undefined : value))
      .nullable().required("Currency Code is required"),
    rateAtBuy: yup
      .string()
      .required()
      .matches(/^\d+(\.\d+)?$/, "Rate at Buy must be a number"),
    rateAtSale: yup
      .string()
      .required()
      .matches(/^\d+(\.\d+)?$/, "Rate at Sale must be a number"),
  })
  .required();

export default CurrencyRateValidationSchema;