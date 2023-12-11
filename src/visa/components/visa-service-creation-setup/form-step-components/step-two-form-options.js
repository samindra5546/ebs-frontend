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
    .required('Application Guideline required'),

  whoCanApply: yup.string().trim().required('This field is required'),

  requiredDocuments: yup
    .string()
    .trim()
    .required('Mention The Required Documents')
});
