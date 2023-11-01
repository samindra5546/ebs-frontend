import * as yup from 'yup'

const MAX_IMAGE_SIZE = 10485760 // 10 MB
const MAX_PDF_SIZE = 41943040 // 40 MB

export const packageStepOneSchema = yup
  .object({
    packageCode: yup
      .string()
      .trim()
      .required('Tour Code required')
      .max(5, 'Tour Code length must be less or equal to 5')
      .matches(/^\S*$/, 'Tour Code cannot contain spaces'),
    packageName: yup
      .string()
      .trim()
      .required('Package Name required')
      .max(200, 'Package Name should be less than 200 characters'),
    locationId: yup
      .number()
      .typeError('Location required')
      .required('Location required'),
    tourDirection: yup.string().trim().required('Tour Direction required'),
    packageCategory: yup
      .array()
      .of(
        yup.object().shape({
          value: yup
            .number()
            .required('Package Category must have at least 1 item')
        })
      )
      .required('Package Category required')
      .min(1, 'Package Category must have at least 1 item'),
    packageTag: yup
      .array()
      .of(
        yup.object().shape({
          value: yup.number().required('Package Tag must have at least 1 item')
        })
      )
      .required('Package Tag required')
      .min(1, 'Package Tag must have at least 1 item'),
    suitableFor: yup.string().trim().required('Suitable For required'),
    travelMode: yup.string().trim().required('Travel Mode required'),
    packageMode: yup.string().trim().required('Package Mode required'),
    noOfNights: yup
      .string()
      .nullable()
      // .typeError('No Of Nights must be a number')
      .when('packageMode', {
        is: (v) => v == 'NIGHT_STAY',
        then: (schema) =>
          schema
            .min(0, 'Minimum value should be 0 Night ')
            .required('No Of Nights required')
      }),
    noOfDays: yup
      .string()
      .nullable()
      // .when('noOfNights', (noOfNights, schema) => {
      // 	return schema.test({
      // 		test: function (noOfDays) {
      // 			if (!noOfDays) return true
      // 			if (
      // 				noOfDays > parseInt(noOfNights?.[0]) &&
      // 				noOfDays == parseInt(noOfNights?.[0]) + 1
      // 			) {
      // 				return true
      // 			} else {
      // 				return false
      // 			}
      // 		},
      // 		message: 'No. of Days will be No. of Night + 1'
      // 	})
      // }),
      .when('packageMode', {
        is: (v) => v == 'NIGHT_STAY',
        then: (schema) =>
          schema
            .min(0, 'Minimum value should be 0 Night ')
            .required('No Of Nights required')
      }),
    activityDuration: yup
      .number()
      .typeError('Duration must be a number')
      .nullable()
      .optional()
      .when('packageMode', {
        is: (v) => v != 'NIGHT_STAY',
        then: (schema) =>
          schema
            .min(1, 'Activity Duration must be greater than or equal to 1')
            .max(24, 'Activity Duration must be less than or equal to 24')
            .required('Duration required')
      }),
    packageStartDate: yup.string().nullable(),
    packageEndDate: yup
      .string()
      .nullable()
      .when('packageStartDate', (packageStartDate, schema) => {
        return schema.test({
          test: function (packageEndDate) {
            if (
              Array.isArray(packageStartDate)
                ? !packageStartDate?.[0]
                : !packageStartDate
            )
              return true
            if (packageStartDate == packageEndDate) return true
            const startDateObj = new Date(packageStartDate)
            const endDateObj = new Date(packageEndDate)

            return startDateObj <= endDateObj
          },
          message: 'End date must be equal to or after the start date'
        })
      }),
    selectionOfDays: yup
      .array()
      .of(
        yup.object().shape({
          label: yup.string(),
          value: yup.string()
        })
      )
      .min(1, 'Select at least one day')
      .required('Tour Operation Days required'),
    salesChannel: yup
      .number()
      .required('Sales Channel required')
      .typeError('Select a sales channel'),
    packageBookingMethod: yup
      .number()
      .typeError('Package booking method required')
      .required(),
    image: yup
      .array()
      .of(
        yup.object().shape({
          file: yup
            .mixed()
            .test('is-valid-type', 'Not valid image type', (value) => {
              if (typeof value === 'string') return true
              return isValidFileType(value && value.name.toLowerCase(), 'image')
            })
            .test(
              'is-valid-size',
              `Max allowed size is ${MAX_IMAGE_SIZE / 1024 / 1024} MB`,
              (value) => {
                if (typeof value === 'string') return true
                return value && value.size <= MAX_IMAGE_SIZE
              }
            )
            .test(
              'imageDimensions',
              'Image dimensions must be at least 240x88 px',
              async (file) => {
                if (!file) return true // If no file is provided, don't perform the validation.
                if (typeof file === 'string') return true
                const img = new Image()
                img.src = URL.createObjectURL(file)
                return new Promise((resolve) => {
                  img.onload = () => {
                    if (!img.width || !img.height) resolve(false) // Ensure that the width and height properties exist.

                    // Define your criteria for width and height here.
                    const minWidth = 240
                    const minHeight = 88

                    resolve(img.width >= minWidth && img.height >= minHeight)
                  }
                })
              }
            ),
          isActive: yup.boolean().nullable(),
          position: yup.string().required('Image position required')
        })
      )
      .min(1, 'Image must have at least 1 item'),
    brochurePath: yup
      .mixed()
      .nonNullable('Brochure required')
      .test('brochureTest', 'Brochure required', (value) => {
        if (!value) return false
        return true
      })
      .test(
        'is-valid-size',
        `Max allowed size is ${MAX_PDF_SIZE / 1024 / 1024} MB`,
        (value) => {
          if (typeof value === 'string') return true
          return value && value.size <= MAX_PDF_SIZE
        }
      )
  })
  .required()

const validFileExtensions = {
  image: ['jpg', 'gif', 'png', 'jpeg', 'svg', 'webp']
}
function isValidFileType(fileName, fileType) {
  return (
    fileName &&
    validFileExtensions[fileType].indexOf(fileName.split('.').pop()) > -1
  )
}
