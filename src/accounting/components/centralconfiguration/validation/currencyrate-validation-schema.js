import * as yup from 'yup';

const CurrencyRateValidationSchema = yup.object().shape({
  rates: yup
    .array()
    .test(
      'at-least-one-positive-rate',
      'At least one Currency, with both rate (Bank or IATA) must be set',
      (rows = []) => {
        return rows.some((row) => {
          const bank = parseFloat(row?.usdToTargetRateBank);
          const iata = parseFloat(row?.usdToTargetRateIATA);

          return (
            typeof bank === 'number' &&
            bank > 0 &&
            typeof iata === 'number' &&
            iata > 0
          );
        });
      }
    )
});

export default CurrencyRateValidationSchema;

