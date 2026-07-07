import * as yup from 'yup';

const EMAIL_VALIDATION_REGEX =
  /^[a-zA-Z0-9](?!.*[._-]{2})[a-zA-Z0-9._-]*[a-zA-Z0-9]?@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,6}$/;

export const greaterThanZeroRegExp = /^\d+(?:\.\d{1,2})?$/;

export const validateEmail = (message = 'Invalid email address') => {
  return yup
    .string()
    .trim()
    .notRequired()
    .test('is-valid-email', message, (value) => {
      if (value) {
        return EMAIL_VALIDATION_REGEX.test(value);
      }
      return true;
    });
};

export const validateNumber = () => {
  return yup
    .number()
    .transform((parsedValue, originalValue) =>
      originalValue === '' || isNaN(originalValue) ? null : parsedValue
    )
    .typeError('Value must be a number.')
    .nullable(true);
};

export const validateAmount = ({
  minimumDigit = 1,
  maximumDigit = 10,
  allowDecimal = true,
  emptyValue = null
} = {}) => {
  // Only validated integers may be interpolated into the pattern — anything
  // else could change the regex semantics or throw a SyntaxError.
  const min = Number.isInteger(minimumDigit) ? minimumDigit : 1;
  const max = Number.isInteger(maximumDigit) ? maximumDigit : 10;
  const regex = allowDecimal
    ? new RegExp(String.raw`^\d{${min},${max}}(\.\d{0,2})?$`)
    : new RegExp(String.raw`^\d{${min},${max}}$`);
  const errorMessage = allowDecimal
    ? `Must be ${min}-${max} digits with up to 2 decimals.`
    : `Must be ${min}-${max} digits without decimals.`;

  return yup
    .number()
    .transform((parsedValue, originalValue) =>
      originalValue === '' || isNaN(originalValue) ? emptyValue : parsedValue
    )
    .typeError('Value must be a number.')
    .nullable(true)
    .test(
      'max-and-min',
      errorMessage,
      (value) => !value || regex.test(value.toString())
    );
};

export const validateDate = () => {
  return yup.date().notRequired();
  // .transform((current) => {
  //   return current
  //     ? new Date(current.getTime() - current.getTimezoneOffset() * 60000)
  //     : null;
  // });
};

export const mobileNumberPattern = /^(\+[0-9()]{8,14}|[0-9()]{9,15})$/;
export const emailAddressPattern =
  /^[a-zA-Z0-9_.]{2,40}@[a-zA-Z0-9_.]{1,20}(\.[a-zA-Z0-9]{1,10})+$/;

