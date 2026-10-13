import * as yup from 'yup';

const notifySchema = yup.object().shape({
  value: yup.string().required('Notify email is required')
});

const approvedBySchema = yup.object().shape({
  value: yup.string().required('Approved email is required')
});

// The four starred columns of the Requisition Details table. `amount` is
// derived (quantity x unit price) and has no rule of its own: a valid row can
// legitimately total less than 1 (e.g. 1 x 0.50), and an error on that disabled
// cell would be unfixable by the user. `specification` is UI-only and unchecked.
//
// Deliberately `yup.mixed()` + `.test()`, NOT `yup.string()/number()` with
// `.trim()`/transforms: the resolver hands `handleSubmit` yup's CAST values, so
// a casting schema would turn the unit price string ("1234.5") into a number
// and trim descriptions in the request body. These tests only read the value,
// so the payload stays byte-identical.
const isBlank = (value) =>
  value === undefined || value === null || String(value).trim() === '';

const requiredText = (label) =>
  yup.mixed().test('required', `${label} is required`, (v) => !isBlank(v));

const requiredPositive = (label, minimum) =>
  yup
    .mixed()
    .test('required', `${label} is required`, (v) => !isBlank(v))
    .test('positive', `${label} must be greater than 0`, (v) => {
      if (isBlank(v)) return true; // already reported by `required`
      const number = Number(String(v).replace(/,/g, ''));
      return Number.isFinite(number) && number >= minimum;
    });

const requisitionDetailsSchema = yup.object().shape({
  itemDescription: requiredText('Item Description'),
  quantity: requiredPositive('Quantity', 1),
  unit: requiredText('Unit'),
  unitPrice: requiredPositive('Unit Price', Number.MIN_VALUE)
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
    .required('Notify mail is required'),
  requisitionDetails: yup.array().of(requisitionDetailsSchema)
});

export default RequisitionSchema;

