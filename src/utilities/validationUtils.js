import * as yup from 'yup';

const EMAIL_VALIDATION_REGEX =
  /^[a-zA-Z0-9](?!.*[._-]{2})[a-zA-Z0-9._-]*[a-zA-Z0-9]?@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,6}$/;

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

export const validateAmount = (min = 1, max = 10) => {
  return yup
    .number()
    .transform((p, o) => (o === '' ? null : Number(o)))
    .nullable(true)
    .test(
      'max-and-min',
      `Min ${min} digit, Max ${max} digits, after Decimal point 2 digits.`,
      (value) => {
        if (value) {
          const regex = new RegExp(
            `^(?=.*\\d)\\d{${min},${max}}(\\.\\d{1,2})?$`
          );
          return regex.test(value.toString());
        }
        return true;
      }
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
