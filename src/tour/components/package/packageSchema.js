import * as yup from 'yup'

const MAX_IMAGE_SIZE = 10485760 // 10 MB
const MAX_PDF_SIZE = 41943040 // 40 MB

export const packageStepOneSchema = yup
	.object({
		packageCode: yup
			.string()
			.trim()
			.required('Tour code required')
			.max(5, 'Tour code length must be less or equal to 5'),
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
					value: yup.number().required('Minimum 1 package category required')
				})
			)
			.required('Package Category is a required field')
			.min(1, 'Minimum 1 package category required'),
		packageTag: yup
			.array()
			.of(
				yup.object().shape({
					value: yup.number().required('Minimum 1 package tag required')
				})
			)
			.required('Package Tag is a required field')
			.min(1, 'Minimum 1 package tag required'),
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
			.string()
			.nullable()
			.when('packageMode', {
				is: (v) => v != 'NIGHT_STAY',
				then: (schema) =>
					schema
						.min(0, 'Minimum value should be 0 hour ')
						.required('Duration required')
			}),
		packageStartDate: yup.string().nullable(),
		packageEndDate: yup
			.string()
			.nullable()
			.when('packageStartDate', (packageStartDate, schema) => {
				return schema.test({
					test: function (packageEndDate) {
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
			.min(1, 'Select at least one day'),
		salesChannel: yup.number().optional().typeError('Select a sales channel'),
		packageBookingMethod: yup
			.number()
			.typeError('Package booking method is required')
			.required(),
		image: yup
			.array()
			.of(
				yup.object().shape({
					file: yup
						.mixed()
						.required('Image is required')
						.test('is-valid-type', 'Not valid image type', (value) =>
							isValidFileType(value && value.name.toLowerCase(), 'image')
						)
						.test(
							'is-valid-size',
							`Max allowed size is ${MAX_IMAGE_SIZE / 1024 / 1024} MB`,
							(value) => value && value.size <= MAX_IMAGE_SIZE
						),
					isActive: yup.boolean().nullable(),
					position: yup.string().required('Image position required')
				})
			)
			.min(1, 'Minimum 1 image required!'),
		brochurePath: yup
			.mixed()
			.required('Brochure is required!')
			.test(
				'is-valid-size',
				`Max allowed size is ${MAX_PDF_SIZE / 1024 / 1024} MB`,
				(value) => value && value.size <= MAX_PDF_SIZE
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
