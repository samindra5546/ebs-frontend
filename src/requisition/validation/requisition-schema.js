import * as yup from 'yup';

const notifySchema = yup.object().shape({
  value: yup.number().min(1).required('Notify email is required')
});

const approvedBySchema = yup.object().shape({
  value: yup.number().min(1).required('Approved email is required')
});

const requisitionDetailsSchema = yup.object().shape({
  itemDescription: yup.string().notRequired(),
  amount: yup
    .number()
    .min(1, 'Amount must be greater than 0')
    .transform((value) => (isNaN(value) ? undefined : value))
    .notRequired(),
  quantity: yup
    .number()
    .min(1, 'Quantity must be greater than 0')
    .transform((value) => (isNaN(value) ? undefined : value))
    .notRequired(),
  unitPrice: yup
    .number()
    .min(1, 'Unit Price must be greater than 0')
    .transform((value) => (isNaN(value) ? undefined : value))
    .notRequired(),
  unit: yup
    .string()
    .transform((value) => (isNaN(value) ? undefined : value))
    .notRequired('Unit is required')
});

const RequisitionSchema = yup.object({
  // priority: yup.string().required('Priority is required'),
  requisitionType: yup.string().required('Requisition Type is required'),
  departmentId: yup.string().required('Department is required'),
  subject: yup
    .string()
    .required('Subject is required')
    .max(250, 'Maximum 250 Characters allowed'),
  requiredDate: yup.date().required('Required Date is required'),
  approvedBy: yup
    .array()
    .of(approvedBySchema)
    .min(1, 'At least one Approver mail is required')
    .required('Approver mail is required'),
  notifyTo: yup
    .array()
    .of(notifySchema)
    .min(1, 'At least one notify mail is required')
    .required('Notify mail is required')
  // requisitionDetails: yup.array().of(requisitionDetailsSchema)
});

export default RequisitionSchema;

