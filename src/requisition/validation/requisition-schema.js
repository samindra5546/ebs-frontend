import * as yup from 'yup';

const RequisitionSchema = yup.object({
  field1: yup.number().required('Field1` is required'),
  day: yup.array().min(1).of(yup.string())
});

export default RequisitionSchema;
