import * as yup from 'yup';

// const Holiday_Array_validationSchema = yup.object().shape({
//   holidays: yup.array().of(
//     yup.object().shape({
//       holidayName: yup.string().min(4).required('Holiday Name is required'),
//       holidayStartDate: yup.date().required('Start Date is required'),
//       holidayEndDate: yup
//         .date()
//         .required('End Date is required')
//         .min(
//           yup.ref('holidayStartDate'),
//           'End Date must be later than Start Date'
//         ),
//       noOfDays: yup.number().required('Number of Days is required')
//     })
//   )
// });

const holidayDetailsSchema = yup.object().shape({
  holidayName: yup
    .string()
    // .min(4, 'Holiday Name at least 4 characters')
    .required('Holiday Name is required'),
  holidayStartDate: yup.string().required('Start Date is required'),
  holidayEndDate: yup.string().required('End Date is required'),
  // noOfDays: yup.string().required('No. of Days is required'),
  // .matches(/^[0-9]*$/, 'Only number allowed'),
  branchId: yup.array().min(1, 'At Least A Branch is required')
});

const Holiday_Array_validationSchema = yup
  .object({
    holidayList: yup.array().of(holidayDetailsSchema)
  })
  .required();

export default Holiday_Array_validationSchema;

