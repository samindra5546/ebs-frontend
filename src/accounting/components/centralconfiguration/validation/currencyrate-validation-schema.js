import * as yup from 'yup';

const CurrencyRateValidationSchema = yup.object().shape({
  rates: yup
    .array()
    .test(
      'at-least-one-positive-rate',
      'At least one Currency, with both rate (Bank or IATA) must be set',
      (rows = []) => {
        return rows.every((row) => {
          const bank = parseFloat(row?.usdToTargetRateBank);
          const iata = parseFloat(row?.usdToTargetRateIATA);

          const bankEmpty = isEmpty(row?.usdToTargetRateBank);
          const iataEmpty = isEmpty(row?.usdToTargetRateIATA);

          if (bankEmpty && iataEmpty) return true;
          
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

const isEmpty = (v) => v === '' || v === null || v === undefined;

export default CurrencyRateValidationSchema;





