import * as yup from 'yup';
import { configs } from '../../../../tour/tour-configs/config';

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
    .object()
    .typeError('Select a Country')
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
  visaModeId: yup
    .number()
    .required('Visa mode is required')
    .typeError('Select a Visa Mode'),

  visaTypeId: yup
    .number()
    .required('Visa type is required')
    .typeError('Select a Valid Visa Type'),
  visaEntryTypeId: yup
    .number()
    .required('Entry type is required')
    .typeError('Select a valid Entry Type'),

  validity: yup
    .string()
    .max(100, 'Validity cannot be larger than 100 character')
    .required('Validity is required'),
  maxStay: yup
    .string()
    .max(100, 'Maximum stay cannot be larger than 100 character')
    .required('Maximum stay is required'),

  processingTime: yup
    .string()
    .max(100, 'Processing time cannot be larger than 100 character')
    .required('Processing time is required'),
  disclaimer: yup
    .string()
    .max(100, 'Disclaimer cannot be larger than 100 character')
    .nullable(),
  salesChannel: yup.number().required('Sales channel is required'),

  visaFeePerPerson: yup
    .number()
    .typeError('Visa fee must be a number')
    .transform((val, orig) => (orig == '' ? 0 : val))
    .min(0, 'Visa fee must be greater than or equal to 0')
    .max(
      configs.MAX_INPUT_DIGIT,
      `Visa fee must be less than or equal to ${configs.MAX_INPUT_DIGIT}`
    )
    .required('Visa fee is required'),
  serviceChargePerPerson: yup
    .number()
    .typeError('Service charge must be a number')
    .transform((val, orig) => (orig == '' ? 0 : val))
    .min(0, 'Service charge must be greater than or equal to 0')
    .max(
      configs.MAX_INPUT_DIGIT,
      `Service charge must be less than or equal to ${configs.MAX_INPUT_DIGIT}`
    )
    .required('Service charge is required')
});
