import * as yup from 'yup';

const CurrencyRateValidationSchema = yup.object().shape({
  rates: yup.array().of(
    yup.object().shape({
      toUSD: yup
        .number()
        .typeError('USD rate must be a number')
        .moreThan(0, 'USD rate must be greater than 0')
        .required('USD rate is required'),

      toBDT: yup
        .number()
        .typeError('BDT rate must be a number')
        .moreThan(0, 'BDT rate must be greater than 0')
        .required('BDT rate is required')
    })
  )
  // .min(1, 'At least one rate is required')
});

export default CurrencyRateValidationSchema;

