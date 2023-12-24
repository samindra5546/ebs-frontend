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
  isActive: yup.boolean(),

  visaCountryId: yup
    .number()
    // .object()
    // .shape({
    //   label: yup.string().notRequired(),
    //   value: yup.number().notRequired()
    // })
    .required('Country name is required'),
  inheritFrom: yup.object().notRequired(),

  visaServiceName: yup
    .string()
    .required('Visa service name is required')
    .max(100, 'Name must be at most 100 characters'),
  visaModeId: yup.number().required('Visa mode is required'),

  visaTypeId: yup.number().required('Visa type is required'),
  visaEntryTypeId: yup.number().required('Entry type is required'),

  validity: yup.string().required('Validity is required'),
  maxStay: yup.string().required('Maximum stay is required'),

  processingTime: yup.string().required('Processing time is required'),
  salesChannel: yup.number().required('Sales channel is required'),
  visaFeePerPerson: yup
    .number()
    .min(0, 'Visa fee per person cannot be negative')
    .max(9999999, 'Visa fee cannot be more than 7 digit')
    .required('Visa fee per person is required')
    .typeError('Visa fee must be a valid number'),
  serviceChargePerPerson: yup
    .number()
    .min(0, 'Service Charge cannot be negative')
    .max(9999999, 'Service Charge cannot be more than 7 digit')
    .required('Service Charge is required')
    .typeError('Service Charge must be a valid number')
});
