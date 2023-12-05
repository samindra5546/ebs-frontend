import * as yup from 'yup';

export const defaultValues = {
  isActive: false,

  visaCountryId: null,
  inheritFrom: null,

  // country: {
  //   label: null,
  //   value: null
  // },

  visaServiceName: null,
  visaModeId: null,

  visaTypeId: null,
  visaEntryTypeId: null,

  validity: null,
  maxStay: null,

  processingTime: null,
  salesChannel: null
};

export const schema = yup.object().shape({
  isActive: yup.boolean().required('Visa status is required'),

  visaCountryId: yup
    .number()
    // .object()
    // .shape({
    //   label: yup.string().notRequired(),
    //   value: yup.number().notRequired()
    // })
    .required('Country name is required'),
  inheritFrom: yup.number().notRequired(),

  visaServiceName: yup.string().required('Visa service name is required'),
  visaModeId: yup.number().required('Visa mode is required'),

  visaTypeId: yup.number().required('Visa type is required'),
  visaEntryTypeId: yup.number().required('Entry type is required'),

  validity: yup.number().required('Validity is required'),
  maxStay: yup.number().required('Maximum stay is required'),

  processingTime: yup.number().required('Processing time is required'),
  salesChannel: yup.number().required('Sales channel is required')
});

