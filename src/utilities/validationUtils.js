import * as yup from 'yup';

export const validateEmail = (message = 'Invalid email address') => {
  return yup
    .string()
    .trim()
    .notRequired()
    .matches(
      /^[a-zA-Z0-9](?!.*[._-]{2})[a-zA-Z0-9._-]*[a-zA-Z0-9]?@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,6}$/,
      message
    );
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
