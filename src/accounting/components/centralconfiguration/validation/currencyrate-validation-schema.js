import * as yup from 'yup';

const CurrencyRateValidationSchema = yup.object().shape({
  rates: yup.array().of(
    yup.object().shape({
      toUSD: yup
        .number()
        .typeError('USD must be a number')
        .moreThan(0, 'USD must be greater than 0')
        .required('USD is required'),

      toBDT: yup
        .number()
        .typeError('BDT must be a number')
        .moreThan(0, 'BDT must be greater than 0')
        .required('BDT is required')
    })
  )
  // .min(1, 'At least one rate is required')
});

export default CurrencyRateValidationSchema;

