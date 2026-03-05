import * as yup from 'yup';

export const BSvalidationSchema = yup
  .object({
    branchIds: yup
      .array()
      .min(1, 'At least a Branch is required')
      .required('At least a Branch is required'),
    currencyCode: yup.string().trim().required('Currency is required'),
    currentToDate: yup.string().trim().required('Current Year Date is required')
  })
  .required()
  .test(
    'dateValidation',
    'Comparative Year as on date must be less than current year',
    (values) =>
      !(new Date(values.previousToDate) > new Date(values.currentToDate))
  );

export const ISvalidationSchema = yup
  .object({
    branchIds: yup
      .array()
      .min(1, 'At least a Branch is required')
      .required('At least a Branch is required'),
    currencyCode: yup.string().trim().required('Currency is required'),
    currentToDate: yup
      .string()
      .trim()
      .required('Current Year "To Date" is required'),
    currentFromDate: yup
      .string()
      .trim()
      .required('Current Year "From Date" is required')
  })
  .required()
  .test(
    'currentDateValidation',
    'Current Year "From Date" is greater than "To Date"',
    (values) =>
      !(new Date(values.currentFromDate) > new Date(values.currentToDate))
  )
  .test(
    'comparativePairRequired',
    'Both Comparative Year "From Date" and "To Date" are required',
    (values) =>
      (!values.previousFromDate && !values.previousToDate) ||
      (!!values.previousFromDate && !!values.previousToDate)
  )
  .test(
    'previousDateValidation',
    'Comparative Year "From Date" is greater than "To Date"',
    (values) =>
      !values.previousFromDate ||
      !values.previousToDate ||
      !(new Date(values.previousFromDate) > new Date(values.previousToDate))
  )
  .test(
    'comparativeLessThanCurrent',
    '"Comparative Year Dates" must be less than Current Year "From Date"',
    (values) =>
      !values.previousFromDate ||
      (!(
        new Date(values.previousFromDate) >= new Date(values.currentFromDate)
      ) &&
        !(new Date(values.previousToDate) >= new Date(values.currentFromDate)))
  );

