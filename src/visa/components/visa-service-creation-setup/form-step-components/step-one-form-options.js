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

export const schema = yup.object().shape({
  visaStatus: yup.boolean().required('Visa status is required'),

  country: yup
    .number()
    // .object()
    // .shape({
    //   label: yup.string().notRequired(),
    //   value: yup.number().notRequired()
    // })
    .required('Country name is required'),
  inheritFrom: yup.number().notRequired(),

  visaServiceName: yup.string().required('Visa service name is required'),
  visaMode: yup.number().required('Visa mode is required'),

  visaType: yup.number().required('Visa type is required'),
  entryType: yup.number().required('Entry type is required'),

  validity: yup.number().required('Validity is required'),
  maximumStay: yup.number().required('Maximum stay is required'),

  processingTime: yup.number().required('Processing time is required'),
  salesChannel: yup.number().required('Sales channel is required')
});
