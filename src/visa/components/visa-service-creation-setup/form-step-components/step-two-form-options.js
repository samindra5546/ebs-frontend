import * as yup from 'yup';

export const defaultValues = {
  applicationGuideline: null,
  whoCanApply: null,
  requiredDocuments: null,
  policy: null,
  additionalInformation: null
};

export const stepTwoSchema = yup.object().shape({
  applicationGuideline: yup
    .string()
    .trim()
    .required('Application guideline is required'),

  whoCanApply: yup.string().trim().required('Specify who can apply'),

  requiredDocuments: yup
    .string()
    .trim()
    .required('Mention the required documents')
});
