import * as yup from 'yup';

const Holiday_Array_validationSchema = yup.object().shape({
  holidays: yup.array().of(
    yup.object().shape({
      holidayName: yup.string().min(4).required('Holiday Name is required'),
      holidayStartDate: yup.date().required('Start Date is required'),
      holidayEndDate: yup
        .date()
        .required('End Date is required')
        .min(
          yup.ref('holidayStartDate'),
          'End Date must be later than Start Date'
        ),
      noOfDays: yup.number().required('Number of Days is required')
    })
  )
});

export default Holiday_Array_validationSchema;
