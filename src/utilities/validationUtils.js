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

export const validateDate = () => {
  return yup
    .date()
    .notRequired()
    .transform((current) => {
      return current
        ? new Date(current.getTime() - current.getTimezoneOffset() * 60000)
        : null;
    });
};
