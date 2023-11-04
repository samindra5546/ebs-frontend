import * as yup from 'yup';
//location create schema
const MAX_IMAGE_SIZE = 2097152;
const locationSetupScheme = yup
  .object({
    locationName: yup.string().trim().required('Location name is required.'),
    description: yup
      .string()
      .trim()
      .max(500, 'Location name must not exceed 50 characters'),
    localCurrency: yup.string().trim().nullable(),
    localLanguage: yup.string().trim().nullable(),
    latitude: yup.string().nullable(),
    longitude: yup.string().nullable(),
    locationMapLink: yup.string().required(),
    weather: yup.string(),
    isActive: yup.boolean(),
    tagSorts: yup.array().of(
      yup.object().shape({
          tagIdentifierId: yup.string().required('Tag Identifier is required'),
          sortOrder: yup
            .number()
            .typeError('Must be a number')
            .min(0, 'Must be greater than 0')
            .max(10000000, 'Must be less than 10000000')
            .transform((_, val) => (val === '' ? null : Number(val)))
      })
    ),
    // sortOrder: yup
    // .array()
    // .of(
    //   yup
    //     .number()
    //     .typeError('Must be a number')
    //     .min(1, 'Must be greater than 0')
    //     .max(10000000, 'Must be less than 10000000')
    //     .transform((_, val) => (val === '' ? null : Number(val)))
    // ),
    // tagIdentifierId: yup.array().of(yup.mixed()),
    countryId: yup.string().required('Country is required'),
    locationContents: yup.array().of(
      yup.object().shape({
        file: yup
          .mixed()
          .required('Image required')
          // .test('is-valid-type', 'Not valid image type', (value) =>
          // 	isValidFileType(value && value.name.toLowerCase(), 'image')
          // )
          .test(
            'is-valid-size',
            `Max allowed size is ${MAX_IMAGE_SIZE / 1024 / 1024} MB`,
            (value) => value && value.size <= MAX_IMAGE_SIZE,
          ),
        // .test(
        // 	'imageDimensions',
        // 	'Image dimensions must be at least 240x88 px',
        // 	async (file) => {
        // 		if (!file) return true // If no file is provided, don't perform the validation.
        // 		const img = new Image()
        // 		img.src = URL.createObjectURL(file)
        // 		return new Promise((resolve) => {
        // 			img.onload = () => {
        // 				if (!img.width || !img.height) resolve(false) // Ensure that the width and height properties exist.

        // 				// Define your criteria for width and height here.
        // 				const minWidth = 240
        // 				const minHeight = 88

        // 				resolve(img.width >= minWidth && img.height >= minHeight)
        // 			}
        // 		})
        // 	}
        // ),
        isActive: yup.boolean().nullable(),
        position: yup.string().required('Image position required'),
      }),
    ),
    //   .min(1, 'Image must have at least 1 item'),
    pointsOfInterests: yup.array().of(
      yup.object({
        poiName: yup.string().nullable(),
        description: yup.string().nullable(),
        isActive: yup.boolean(),
        pointsOfInterestContents: yup.array().of(
          yup.object().shape({
            file: yup
              .mixed()
              .required('Image required')
              //   .test('is-valid-type', 'Not valid image type', (value) =>
              //     isValidFileType(value && value.name.toLowerCase(), 'image'),
              //   )
              .test(
                'is-valid-size',
                `Max allowed size is ${MAX_IMAGE_SIZE / 1024 / 1024} MB`,
                (value) => value && value.size <= MAX_IMAGE_SIZE,
              ),
            //   .test('imageDimensions', 'Image dimensions must be at least 240x88 px', async (file) => {
            //     if (!file) return true; // If no file is provided, don't perform the validation.
            //     const img = new Image();
            //     img.src = URL.createObjectURL(file);
            //     return new Promise((resolve) => {
            //       img.onload = () => {
            //         if (!img.width || !img.height) resolve(false); // Ensure that the width and height properties exist.

            //         // Define your criteria for width and height here.
            //         const minWidth = 240;
            //         const minHeight = 88;

            //         resolve(img.width >= minWidth && img.height >= minHeight);
            //       };
            //     });
            //   }),
            videoLink: yup.string().nullable(),
            position: yup.string().required('Image position required'),
          }),
        ),
      }),
    ),
  })
  .required();

export default locationSetupScheme;
