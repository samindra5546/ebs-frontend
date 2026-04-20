import * as yup from 'yup';

const CurrencyRateValidationSchema = yup.object().shape({
  rates: yup
    .array()
    .test(
      'valid-currency-rates',
      'At least one Currency must have both valid Bank and IATA rates, and partial entries are not allowed',
      (rows = []) => {
        let hasAtLeastOneValidRow = false;

        const isEmptyValue = (v) => {
          if (v === '' || v === null || v === undefined) return true;
          const num = parseFloat(v);
          return isNaN(num) || num === 0;
        };

        const isValid = rows.every((row) => {
          const rawBank = row?.usdToTargetRateBank;
          const rawIata = row?.usdToTargetRateIATA;

          const bank = parseFloat(rawBank);
          const iata = parseFloat(rawIata);

          const bankEmpty = isEmptyValue(rawBank);
          const iataEmpty = isEmptyValue(rawIata);

          // Case 1: both empty → allowed, but doesn't count as valid row
          if (bankEmpty && iataEmpty) return true;

          // Case 2: one empty → invalid
          if (bankEmpty !== iataEmpty) return false;

          // Case 3: both filled → must be > 0
          const rowValid = bank > 0 && iata > 0;

          if (rowValid) {
            hasAtLeastOneValidRow = true;
          }

          return rowValid;
        });

        // Final decision: all rows valid AND at least one meaningful row exists
        return isValid && hasAtLeastOneValidRow;
      }
    )
});

export default CurrencyRateValidationSchema;

