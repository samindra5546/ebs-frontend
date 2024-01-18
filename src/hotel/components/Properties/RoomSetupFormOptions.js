import * as yup from 'yup';

export const bedDefaults = {
  type: '',
  size: ''
};

const propertySpecificationsDefaultValues = {
  roomName: '',
  roomAttributes: '',
  roomType: '',
  roomView: '',
  numberOfThisRoom: '',
  roomMeasurement: '',
  roomPerNight: '',
  smokingPolicy: false
};

const bedDescriptionDefaultValues = {
  bed: [bedDefaults],
  maxNumberOfAdultsOnBed: '',
  numberOfComplimentaryChild: '',
  maxTotalNumberOfPeopleInRoom: ''
};

export const roomSetupFormDefaultValues = {
  ...propertySpecificationsDefaultValues,
  ...bedDescriptionDefaultValues
};

const propertySpecificationsSchema = {
  roomName: yup.string().notRequired(),
  roomAttributes: yup.string().notRequired(),
  roomType: yup.string().notRequired(),
  roomView: yup.string().notRequired(),
  numberOfThisRoom: yup
    .number()
    .transform((val, orig) => (orig == '' ? undefined : val))
    .typeError('Not a valid number')
    .notRequired(),
  roomMeasurement: yup.string().notRequired(),
  rackRatePerNight: yup
    .number()
    .transform((val, orig) => (orig == '' ? undefined : val))
    .typeError('Not a valid number')
    .required('Rack rate per night is required'),
  smokingPolicy: yup.boolean().required('Smoking policy is required')
};

const bedDescriptionSchema = {
  bed: yup.array().of(
    yup.object().shape({
      type: yup.string().required('Bed type is required'),
      size: yup.string().notRequired()
    })
  ),
  maxNumberOfAdultsOnBed: yup
    .number()
    .transform((val, orig) => (orig == '' ? undefined : val))
    .typeError('Not a valid number')
    .required('Maximum number of adults on bed is required'),
  numberOfComplimentaryChild: yup
    .number()
    .transform((val, orig) => (orig == '' ? undefined : val))
    .typeError('Not a valid number')
    .required('Number of complimentary children is required'),
  maxTotalNumberOfPeopleInRoom: yup
    .number()
    .transform((val, orig) => (orig == '' ? undefined : val))
    .typeError('Not a valid number')
    .notRequired()
};

export const roomSetupFormSchema = yup
  .object()
  .shape({ ...propertySpecificationsSchema, ...bedDescriptionSchema });
