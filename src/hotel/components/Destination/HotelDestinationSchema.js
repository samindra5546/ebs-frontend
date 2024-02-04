import * as yup from 'yup';

export const HotelDestinationSchema = yup
  .object({
    locationName: yup.string().trim().required('Destination name is required'),
    description: yup
      .string()
      .trim()
      .max(500, 'Description must not exceed 500 characters'),
    localCurrency: yup.string().trim().nullable(),
    localLanguage: yup.string().trim().nullable(),
    latitude: yup.string().nullable(),
    longitude: yup.string().nullable(),
    locationMapLink: yup.string().required('Destination Map Link is required'),
    weather: yup.string().nullable(),
    isActive: yup.boolean(),
    countryId: yup.string().required('Country is required'),
    cityId: yup.string().required('City is required')
  })
  .required();
