import * as yup from 'yup';

export const validateEmail = (message = 'Invalid email address') => {
  return yup
    .string()
    .trim()
    .matches(
      /^[a-zA-Z0-9](?!.*[._-]{2})[a-zA-Z0-9._-]*[a-zA-Z0-9]?@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,6}$/,
      message
    );
};
