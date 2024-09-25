import { isValidFileType } from '../../tour-utils/validation';
import * as yup from 'yup';
export const POI_MAX_IMAGE_SIZE_IN_MB = 2;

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
          `Max allowed size is ${POI_MAX_IMAGE_SIZE_IN_MB} MB`,
          (value) => value && value.size <= (POI_MAX_IMAGE_SIZE_IN_MB * 1024 * 1024)
        ),
    })
  ).min(1, 'Minimum length is 1').max(4, 'Maximum length is 4')
});

const locationSetupSchema = yup
  .object({
    locationName: yup
      .string()
      .trim()
      .max(100, 'Location name cannot exceed 100 character')
      .required('Location name is required'),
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
      }).required('Location image object is required'),
    // locationImage:  yup.object().shape({
    //   file: yup
    //     .mixed()
    //     .required('Image required')
    //     .test('is-valid-type', 'Not valid image type', (value) =>
    //       isValidFileType(value && value.name.toLowerCase(), 'image')
    //     )
    //     .test(
    //       'is-valid-size',
    //       `Max allowed size is ${POI_MAX_IMAGE_SIZE_IN_MB} MB`,
    //       (value) => value && value.size <= (POI_MAX_IMAGE_SIZE_IN_MB * 1024 * 1024)
    //     ),
    // }).required('Location image object is required'),
    pointsOfInterests: yup.array().of(pointOfInterestSchema)
  })
  .required();

export default locationSetupSchema;
