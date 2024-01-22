import * as yup from 'yup';

export const photoSetupDefaultValues = {
  photoCategory: '',
  roomType: ''
};

export const photoSetupFormSchema = yup.object().shape({
  photoCategory: yup
    .number()
    .transform((val, orig) => (orig == '' ? undefined : val))
    .typeError('Not a valid number')
    .notRequired(),
  roomType: yup
    .number()
    .transform((val, orig) => (orig === '' ? undefined : val))
    .typeError('Not a valid number')
    .notRequired()
});
