import * as yup from 'yup';

export const defaultValues = {
  visaStatus: false,

  country: null,
  inheritFrom: null,

  // country: {
  //   label: null,
  //   value: null
  // },

  visaServiceName: null,
  visaMode: null,

  visaType: null,
  entryType: null,

  validity: null,
  maximumStay: null,

  processingTime: null,
  salesChannel: null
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
