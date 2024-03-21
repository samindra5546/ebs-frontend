import * as yup from 'yup';

export const generalSetupDefault = {
  latitude: 51.505,
  longitude: -0.09,
  nearby: [{}]
};

export const generalSetupSchema = yup.object().shape({
  name: yup.string().required('Property name is required'),
  propertyTypeId: yup
    .number()
    .transform((val, orig) => (orig == '' ? 0 : val))
    .typeError('Property type is required')
    .required('Property type is required'),
  // locationId: yup.mixed().required('Location is required'),
  locationId: yup.mixed().optional(),
  countryId: yup
    .number()
    .transform((val, orig) => (orig == '' ? 0 : val))
    .typeError('Location is required')
    .required('Location is required'),
  cityId: yup
    .number()
    .transform((val, orig) => (orig == '' ? 0 : val))
    .typeError('Location is required')
    .required('Location is required'),
  address: yup.string().required('Area is required'),
  latitude: yup.string().required('Latitude is required'),
  longitude: yup.string().required('Longitude is required'),
  logo: yup.mixed().required('Logo is required')
});

