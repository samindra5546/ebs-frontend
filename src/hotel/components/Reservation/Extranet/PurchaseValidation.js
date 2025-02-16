import * as yup from 'yup';

export const PurchaseValidation = yup.object().shape({
  purchaseAmount: yup
    .number()
    .typeError('Purchase amount must be a valid number') // Ensures only numbers are accepted
    .transform(
      (value, originalValue) => (originalValue === '' ? undefined : value) // Converts empty string to undefined
    )
    .required('Purchase amount is required'),
  file: yup
    .mixed()
    .required('Invoice file is required') // Ensures the file is uploaded
    .test(
      'fileType',
      'Only PDF files are allowed',
      (value) => !value || (value && value.type === 'application/pdf')
    )
});
