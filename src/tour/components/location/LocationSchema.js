import * as yup from 'yup';
//location create schema
const MAX_IMAGE_SIZE = 2097152;
const locationSetupScheme = yup
  .object({
    locationName: yup.string('Please enter a valid location name').trim().required('Location name is required.'),
    description: yup
      .string('Please enter a valid location name')
      .trim()
      .max(500, 'Location name must not exceed 50 characters'),
    localCurrency: yup.string('Please enter Valid Local Currency').trim().nullable(),
    localLanguage: yup.string('Please enter Valid Local Language').trim().nullable(),
    latitude: yup.string().nullable(),
    longitude: yup.string().nullable(),
    locationMapLink: yup.string().required('Map link is required'),
    weather: yup.string('please put a valid weather information'),
    isActive: yup.boolean('status'),
    sortOrder: yup
      .number()
      .nullable()
      .typeError('Must be a number')
      .min(1, 'Must be greater than 0')
      .max(10000000, 'Must be less than 10000000')
      .transform((_, val) => (val === '' ? null : Number(val))),
    tagIdentifierId: yup.mixed().nullable(),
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
        isActive: yup.boolean('status'),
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
