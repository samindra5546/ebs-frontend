import * as yup from 'yup';
const CurrencyRateValidationSchema = yup.object().shape({
    rateForDate: yup.date().required('Date is Required'),
    currencyInformationId: yup.number().required('Currency Code is required'),
    rateAtBuy: yup.number().required(),
    rateAtSale: yup.number().required(),
  }).required();
  
export default CurrencyRateValidationSchema;