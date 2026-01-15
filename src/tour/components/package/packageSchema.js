import * as yup from 'yup';

import { configs } from '../../tour-configs/config';
import { isNumber } from '../../tour-utils/helperUtils';

const maxTwoDecimalPointsRegex = new RegExp('^(\\d*)?(\\.\\d{1,2})?$');

export const calculateTourPackage = ({
  netVal,
  currentMarkUp,
  isCurrentMarkupInPercentage,
  defaultMarkup,
  isDefaultMarkupInPercentage,
  discount,
  isDiscountInPercentage
}) => {
  const net = parseFloat(netVal);
  const current = parseFloat(currentMarkUp);
  const dis = parseFloat(discount);

  let _net;
  if (isDefaultMarkupInPercentage) {
    _net = net ? net + (net * defaultMarkup) / 100 : 0;
  } else {
    _net = net ? net + parseFloat(defaultMarkup) : 0;
  }

  let _current;
  if (current === 0) {
    _current = net;
  } else if (!current) {
    _current = _net;
  } else if (isCurrentMarkupInPercentage) {
    _current = current ? net + (net * current) / 100 : 0;
  } else {
    _current = current ? net + current : 0;
  }

  let _discount = 0;
  if (!dis) {
    _discount = _current;
  } else if (dis && current) {
    _discount = isDiscountInPercentage
      ? _current - (_current * dis) / 100
      : _current - dis;
  } else if (dis && current === 0) {
    _discount = isDiscountInPercentage
      ? _current - (_current * dis) / 100
      : _current - dis;
  } else if (dis && !current) {
    _discount = isDiscountInPercentage ? _net - (_net * dis) / 100 : _net - dis;
  }

  return {
    netPrice: _net,
    salePrice: _current,
    discountPrice: _discount
  };
};

const stepOneSchema = yup
  .object({
    packageCode: yup
      .string()
      .trim()
      // .required('Tour code is required')
      // .max(5, 'Tour code length must be less or equal to 5')
      // .matches(/^\S*$/, 'Tour code cannot contain spaces')
      .notRequired(),
    packageName: yup
      .string()
      .trim()
      .required('Package name is required')
      .max(200, 'Package name should be less than 200 characters'),
    locationId: yup
      .number()
      .typeError('Location is required')
      .required('Location is required'),
    tourDirection: yup
      .string()
      .trim()
      .required('Holiday direction is required'),
    // countryId: yup
    //   .number()
    //   .transform((val, orig) => (orig == '' ? 0 : val))
    //   .notRequired(),
    // cityId: yup
    //   .number()
    //   .transform((val, orig) => (orig == '' ? 0 : val))
    //   .notRequired(),
    packageCategory: yup
      .array()
      .of(
        yup.object().shape({
          value: yup
            .number()
            .required('Package category must have at least 1 item')
        })
      )
      .transform((val, orig) => (orig == '' ? undefined : val))
      .required('Package category is required')
      .min(1, 'Package category must have at least 1 item'),
    packageTag: yup
      .array()
      .of(
        yup.object().shape({
          value: yup.number().required('Package tag must have at least 1 item')
        })
      )
      .transform((val, orig) => (orig == '' ? undefined : val))
      .required('Package tag is required')
      .min(1, 'Package tag must have at least 1 item'),
    tourAudiences: yup
      .array()
      .of(yup.object())
      .transform((val, orig) => (orig == '' ? undefined : val))
      .notRequired(),
    travelMode: yup.string().trim().required('Travel mode is required'),
    packageMode: yup.string().trim().required('Package mode is required'),
    noOfNights: yup
      .number()
      .transform((val, orig) => (orig == '' ? 0 : val))
      .nullable()
      .max(999, `Maximum 999 nights`)
      .typeError('No of night should be number')
      .when('packageMode', {
        is: (v) => v == 'NIGHT_STAY',
        then: (schema) =>
          schema
            .min(1, 'Minimum value should be 1 Night ')
            .required('No of nights is required')
      }),
    noOfDays: yup
      .number()
      .nullable()
      .transform((val, orig) => (orig == '' ? 0 : val))
      .when('packageMode', {
        is: (v) => v == 'NIGHT_STAY',
        then: (schema) =>
          schema
            .min(2, 'Minimum value should be 2 Days ')
            .max(1000, `Maximum 1000 days`)
            .required('No of days is required')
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
            .min(1, 'Activity duration must be greater than or equal to 1')
            .max(24, 'Activity duration must be less than or equal to 24')
            .required('Duration is required')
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
              return true;
            if (packageStartDate == packageEndDate) return true;
            const startDateObj = new Date(packageStartDate);
            const endDateObj = new Date(packageEndDate);

            return startDateObj <= endDateObj;
          },
          message: 'End date must be equal to or after the start date'
        });
      }),
    selectionOfDays: yup
      .array()
      .of(
        yup.object().shape({
          label: yup.string(),
          value: yup.string()
        })
      )
      .transform((val, orig) => (orig == '' ? undefined : val))
      .min(1, 'Select at least one day')
      .required('Holiday operation days is required'),
    salesChannel: yup
      .number()
      .required('Sales channel is required')
      .typeError('Select a sales channel'),
    packageBookingMethod: yup
      .number()
      .typeError('Package booking method is required')
      .required(),
    videoLinks: yup.array().of(
      yup.object({
        linkUrl: yup
          .string()
          .max(
            configs.MAX_INPUT_TEXT,
            `Maximum character should be ${configs.MAX_INPUT_TEXT}`
          )
          .notRequired()
      })
    )
    // image: yup
    //   .array()
    //   .of(
    //     yup.object().shape({
    //       file: yup
    //         .mixed()
    //         .test('is-valid-type', 'Not valid image type', (value) => {
    //           if (typeof value === 'string') return true;
    //           return isValidFileType(
    //             value && value.name.toLowerCase(),
    //             'image'
    //           );
    //         })
    //         .test(
    //           'is-valid-size',
    //           `Max allowed size is ${configs.MAX_IMAGE_SIZE / 1024 / 1024} MB`,
    //           (value) => {
    //             if (typeof value === 'string') return true;
    //             return value && value.size <= configs.MAX_IMAGE_SIZE;
    //           }
    //         )
    //         .test(
    //           'imageDimensions',
    //           'Image dimensions must be at least 240x88 px',
    //           async (file) => {
    //             if (!file) return true; // If no file is provided, don't perform the validation.
    //             if (typeof file === 'string') return true;
    //             const img = new Image();
    //             img.src = URL.createObjectURL(file);
    //             return new Promise((resolve) => {
    //               img.onload = () => {
    //                 if (!img.width || !img.height) resolve(false); // Ensure that the width and height properties exist.

    //                 // Define your criteria for width and height here.
    //                 const minWidth = 240;
    //                 const minHeight = 88;

    //                 resolve(img.width >= minWidth && img.height >= minHeight);
    //               };
    //             });
    //           }
    //         )
    //         .required('Image required'),
    //       isActive: yup.boolean().nullable(),
    //       position: yup.string().when('file', {
    //         is: (v) => v !== '',
    //         then: (schema) => schema.required('Image position is required')
    //       })
    //     })
    //   )
    //   // .test(
    //   //   'minimum-image-count',
    //   //   'At least one image is required',
    //   //   (images) => images?.findIndex((image) => !!image?.file?.path) !== -1
    //   // )
    //   .test(
    //     'unique-cover-position',
    //     '* only one item can have the "COVER" position, and at least one item must have the "COVER" position with active status',
    //     (value) => {
    //       const coverCount = value.filter(
    //         (item) => item.position == 2 && item.isActive
    //       ).length;
    //       return coverCount === 1;
    //     }
    //   )
    //   .min(1, 'At least one image is required'),
    // brochurePath: yup
    //   .mixed()
    //   .nullable()
    //   .test(
    //     'is-valid-size',
    //     `Max allowed size is ${configs.MAX_PDF_SIZE / 1024 / 1024} MB`,
    //     (value) => {
    //       if (!value) return true;
    //       if (typeof value === 'string') return true;
    //       return value && value.size <= configs.MAX_PDF_SIZE;
    //     }
    //   ),
  })
  .required();

const stepTwoSchema = yup
  .object({
    adultMin: yup
      .number()
      .typeError('Adult minimum must be number field!')
      .max(
        configs.MAX_INPUT_DIGIT,
        `Maximum value should be ${configs.MAX_INPUT_DIGIT}`
      )
      .required('Adult minimum number is required'),
    adultMax: yup
      .number()
      .typeError('Adult maximum must be number field!')
      .required('Adult maximum number is required')
      .max(
        configs.MAX_INPUT_DIGIT,
        `Maximum value should be ${configs.MAX_INPUT_DIGIT}`
      )
      .min(yup.ref('adultMin'), 'Max value greater than min value'),
    childMin: yup
      .number()
      .typeError('Child minimum must be number field!')
      .max(
        configs.MAX_INPUT_DIGIT,
        `Maximum value should be ${configs.MAX_INPUT_DIGIT}`
      )
      .required('Child minimum number is required'),
    childMax: yup
      .number()
      .typeError('Child maximum must be number field!')
      .required('Child maximum number is required')
      .max(
        configs.MAX_INPUT_DIGIT,
        `Maximum value should be ${configs.MAX_INPUT_DIGIT}`
      )
      .min(yup.ref('childMin'), 'Max value greater than min value'),
    infantMin: yup
      .number()
      .typeError('Infant minimum must be number field!')
      .max(
        configs.MAX_INPUT_DIGIT,
        `Maximum value should be ${configs.MAX_INPUT_DIGIT}`
      )
      .required('Infant minimum number is required'),
    infantMax: yup
      .number()
      .typeError('Infant maximum must be number field!')
      .required('Infant maximum number is required')
      .max(
        configs.MAX_INPUT_DIGIT,
        `Maximum value should be ${configs.MAX_INPUT_DIGIT}`
      )
      .min(yup.ref('infantMin'), 'Max value greater than min value'),
    noOfPeopleForDisplay: yup
      .string()
      .max(30, `Maximum character should be 30`)
      .optional()
      .typeError('Must be a string'),

    packageOverview: yup.string().trim(),
    inclusion: yup.string().trim(),
    exclusion: yup.string().trim(),
    additionalNote: yup.string(),
    disclaimer: yup
      .string()
      .nullable()
      .max(100, 'Disclaimer should be under 100 character'),
    tourShortDescription: yup
      .string()
      .required('Holiday Description required')
      .max(200, 'Holiday Description should be under 200 character')
  })
  .required();

const stepThreeSchema = yup.object().shape({
  itineraries: yup.array().of(
    yup.object().shape({
      itineraryDay: yup.number().required('Select Day required'),
      itineraryTitle: yup
        .string()
        .max(
          configs.MAX_INPUT_TEXT,
          `Maximum character should be ${configs.MAX_INPUT_TEXT}`
        )
        .required('Itinerary title required'),
      itineraryElements: yup
        .array()
        .of(yup.object().notRequired())
        .min(1, 'Itinerary elements required')
        .required('Itinerary elements required'),
      startTime: yup.string().notRequired(),
      endTime: yup.string().notRequired(),
      description: yup
        .string()
        .max(5000, 'Itinerary description must be at most 5000 characters')
        .notRequired()
      // itineraryContents: yup
      //   .array()
      //   .of(
      //     yup.object().shape({
      //       file: yup
      //         .mixed()
      //         .test('is-valid-type', 'Not valid image type', (value) => {
      //           if (typeof value === 'string') return true;
      //           return isValidFileType(
      //             value && value.name.toLowerCase(),
      //             'image'
      //           );
      //         })
      //         .test(
      //           'is-valid-size',
      //           `Max allowed size is ${MAX_IMAGE_SIZE / 1024 / 1024} MB`,
      //           (value) => {
      //             if (typeof value === 'string') return true;
      //             return value && value.size <= MAX_IMAGE_SIZE;
      //           }
      //         )
      //         .test(
      //           'imageDimensions',
      //           'Image dimensions must be at least 240x88 px',
      //           async (file) => {
      //             if (!file) return true; // If no file is provided, don't perform the validation.
      //             if (typeof file === 'string') return true;
      //             const img = new Image();
      //             img.src = URL.createObjectURL(file);
      //             return new Promise((resolve) => {
      //               img.onload = () => {
      //                 if (!img.width || !img.height) resolve(false); // Ensure that the width and height properties exist.

      //                 // Define your criteria for width and height here.
      //                 const minWidth = 240;
      //                 const minHeight = 88;

      //                 resolve(img.width >= minWidth && img.height >= minHeight);
      //               };
      //             });
      //           }
      //         )
      //         .required('Image required'),
      //       position: yup
      //         .number()
      //         .required('Image Position required')
      //         .transform((val, org) => (org === '' ? undefined : val)),
      //       isActive: yup
      //         .boolean()
      //         .transform((val, orig) => (!orig ? true : val))
      //         .optional()
      //     })
      //   )
      //   .test(
      //     'unique-cover-position',
      //     '* only one item can have the "COVER" position, and at least one item must have the "COVER" position',
      //     (value) => {
      //       const coverCount = value.filter(
      //         (item) => item.position === 2
      //       ).length;
      //       return coverCount === 1;
      //     }
      //   )
    })
  )
});

const stepFourSchema = ({ defaultMarkup, isDefaultMarkupInPercentage }) =>
  yup
    .object({
      // childPolicyIds: yup.array().of(
      //   yup.object().shape({
      //     value: yup.number().required(),
      //     label: yup.string().optional()
      //   })
      // ),
      childPolicyIds: yup
        .number()
        .transform((val, orig) => (orig === '' ? 0 : val))
        .notRequired(),
      refundPolicyId: yup
        .number()
        .transform((val, orig) => (orig === '' ? 0 : val))
        .notRequired(),
      netPrice: yup
        .number()
        .transform((val, orig) => (orig === '' ? 0 : val))
        .test({
          name: 'Max global digits test',
          message: 'Must not exceed two fraction digits',
          test: (value) =>
            isNumber(value) ? maxTwoDecimalPointsRegex.test(value) : true
        })
        .min(1, 'Package cost price must positive number')
        .max(
          configs.MAX_INPUT_DIGIT,
          `Package cost price cannot be more than ${configs.MAX_INPUT_DIGIT}`
        )
        .typeError('Package cost price will be number')
        .required('Package cost price is required!'),
      isCurrentMarkupInPercentage: yup
        .boolean()
        .required('Current Markup type is required'),
      currentMarkUp: yup
        .number()
        .transform((val, orig) => (orig === '' ? undefined : val))
        .min(0.01, 'Current Markup must be greater than 0')
        .max(
          configs.MAX_INPUT_DIGIT,
          `Current markup cannot be more than ${configs.MAX_INPUT_DIGIT}`
        )
        .typeError('Current Markup must be a number')
        .test({
          name: 'Max global digits test',
          message: 'Must not exceed two fraction digits',
          test: (value) =>
            isNumber(value) ? maxTwoDecimalPointsRegex.test(value) : true
        })
        .nullable(),
      isDiscountInPercentage: yup
        .boolean()
        .required('Discount type is required!'),
      discount: yup
        .number()
        .transform((val, orig) => (orig === '' ? undefined : val))
        .min(0, 'Discount must be greater than or equal to 0')
        .test({
          name: 'Max global digits test',
          message: 'Must not exceed two fraction digits',
          test: (value) =>
            isNumber(value) ? maxTwoDecimalPointsRegex.test(value) : true
        })
        .test({
          name: 'whole-number-test',
          message: 'When using percentage, only whole numbers are allowed',
          test: function (value, context) {
            const { isDiscountInPercentage } = this.parent;
            const rawValue = context.originalValue;

            // if discount type is percentage, ensure it's a whole number
            if (
              isDiscountInPercentage &&
              value !== undefined &&
              value !== null
            ) {
              return typeof rawValue !== 'string' || !rawValue.includes('.');
            }

            return true;
          }
        })
        .when(
          [
            'isDiscountInPercentage',
            'netPrice',
            'currentMarkUp',
            'isCurrentMarkupInPercentage'
          ],
          (v, schema) => {
            return schema.test({
              test: (discount) => {
                const [
                  isDiscountInPercentage,
                  netPrice,
                  currentMarkUp,
                  isCurrentMarkupInPercentage
                ] = v;
                const result = calculateTourPackage({
                  netVal: netPrice,
                  currentMarkUp,
                  isCurrentMarkupInPercentage,
                  defaultMarkup: defaultMarkup ? defaultMarkup : 0,
                  isDefaultMarkupInPercentage: isDefaultMarkupInPercentage,
                  discount,
                  isDiscountInPercentage
                });

                return result.discountPrice >= 0;
              },
              message:
                'At most discount price could be Package Sales Price (Web)'
            });
          }
        )
        .typeError('Discount must be a number')
        .optional(),
      cancellationText: yup
        .string()
        .nullable()
        .max(70, 'Cancellation should be under 70 character')
    })
    .required();

const stepFiveSchema = yup.object({});

export {
  stepFiveSchema,
  stepFourSchema,
  stepOneSchema,
  stepThreeSchema,
  stepTwoSchema
};
