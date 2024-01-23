import * as yup from 'yup';

export const policySetupDefaultValues = {
  checkInFrom: '',
  checkInTo: '',
  checkOutFrom: '',
  checkOutTo: '',
  serviceCharge: '',
  tax: '',
  houseRules: '',
  childPolicy: false,
  petPolicy: false,
  detailedChildPolicy: '',
  extraBedRate: ''
};

export const policySetupSchema = yup.object().shape({
  checkInFrom: yup.string().notRequired(),
  checkInTo: yup.string().notRequired(),
  checkOutFrom: yup.string().notRequired(),
  checkOutTo: yup.string().notRequired(),
  serviceCharge: yup
    .number()
    .transform((val, orig) => (orig == '' ? undefined : val))
    .typeError('Not a valid number')
    .notRequired(),
  tax: yup
    .number()
    .transform((val, orig) => (orig == '' ? undefined : val))
    .typeError('Not a valid number')
    .notRequired(),
  houseRules: yup.string().notRequired(),
  childPolicy: yup.boolean().notRequired(),
  petPolicy: yup.boolean().notRequired(),
  detailedChildPolicy: yup.string().notRequired(),
  extraBedRate: yup
    .number()
    .transform((val, orig) => (orig == '' ? undefined : val))
    .typeError('Not a valid number')
    .notRequired()
});
