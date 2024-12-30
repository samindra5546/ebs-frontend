import * as yup from 'yup';
import { isValidFileType } from '../../tour-utils/validation';
//location create schema
const MAX_IMAGE_SIZE = 2097152;

// const locationContentSchema = yup.object().shape({
//   file: yup
//     .mixed()
//     .notRequired()
//     .test(
//       'isFile',
//       'File is Required',
//       (value) => !value || value instanceof File
//     )
// });

const pointOfInterestSchema = yup.object({
  poiName: yup
    .string()
    .max(255, 'Point of interest name should not exceed 255 character')
    .required('Name Required'),
  description: yup.string().nullable(),
  isActive: yup.boolean(),
  pointsOfInterestContents: yup.array().of(
    yup.object().shape({
      file: yup
        .mixed()
        .required('Image required')
        .test('is-valid-type', 'Not valid image type', (value) =>
          isValidFileType(value && value.name.toLowerCase(), 'image')
        )
        .test(
          'is-valid-size',
          `Max allowed size is ${MAX_IMAGE_SIZE / 1024 / 1024} MB`,
          (value) => value && value.size <= MAX_IMAGE_SIZE
        ),

      // videoLink: yup.string().nullable(),
      position: yup.string().when('file', {
        is: (file) => file && file instanceof File,
        then: () => yup.string().required('Position is required'),
        otherwise: () => yup.string().notRequired()
      })
    })
  )
});
const locationSetupSchema = yup
  .object({
    locationName: yup
      .string()
      .trim()
      .max(100, 'Location name cannot exceed 100 character')
      .required('Location name is required'),
    locationCode: yup
      .string()
      // .trim()
      .transform((val, orig) => (orig == '' ? undefined : val))
      .matches(/^[^\s]{3}$/, 'Invalid location code')
      .required('Location code is required'),
    description: yup
      .string()
      .trim()
      .max(500, 'Description must not exceed 500 characters')
      .nullable(),
    localCurrency: yup
      .string()
      .max(30, 'local currency cannot be larger than 30 character')
      .trim()
      .nullable(),
    localLanguage: yup
      .string()
      .max(100, 'language cannot be larger than 100 character')
      .trim()
      .nullable(),
    latitude: yup.string().nullable(),
    longitude: yup.string().nullable(),
    locationMapLink: yup.string().required('Location Map Link is required'),
    weather: yup.string().nullable(),
    isActive: yup.boolean(),
    tagSorts: yup.array().of(
      yup.object().shape({
        tagIdentifierId: yup.string(),
        sortOrder: yup.string()
        // .number().transform((_, val) => (val === '' ? null : Number(val)))
      })
    ),
    countryId: yup.string().required('Country is required'),
    cityId: yup.mixed().required('City is required'),
    locationImage: yup
      .object({
        file: yup
          .mixed()
          .required('Location image is required')
          .test('isFile', 'Location image must be a file', (value) => {
            return value instanceof File;
          })
      })
      .required('Location image object is required'),
    pointsOfInterests: yup.array().of(pointOfInterestSchema)
  })
  .required();

export default locationSetupSchema;

